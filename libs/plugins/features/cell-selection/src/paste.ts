/**
 * Вставка из буфера в выделение (ADR 0219, §2): буфер раскладывается по видимым строкам и
 * колонкам от выделения и уходит в канал записи ядра; пишет плагин правки. Свой формат — со
 * значениями в типе колонки, иначе текст разбирается по типу.
 */
import type { ServiceColumnInfo } from '../../../../grid/engine/src/assembly/createColumns'
import { announceLabel } from '../../../../grid/engine/src/accessibility/announcer'
import { cancelPending } from '../../../../grid/engine/src/actions/cancellation'
import {
  type CellWrite,
  cellWriterOf,
  DEFAULT_WRITE_LIMITS,
  writeCells,
} from '../../../../grid/engine/src/actions/cellWrites'
import { reportAction } from '../../../../grid/engine/src/diagnostics/debugActions'
import { ENGLISH_LABELS } from '../../../../grid/engine/src/localization'
import { announcerLabels } from '../../../../grid/engine/src/accessibility/announcer'
import { serverRowModelReason } from '../../../../grid/engine/src/extensions/pluginDiagnostics'
import { rowSourceOf } from '../../../../grid/engine/src/rows/rowSource'
import {
  readServerAction,
  writeServerAction,
} from '../../../../grid/engine/src/actions/serverActions'
import { isThenable } from '../../../../runtime/async/src/thenable'
import {
  timeSlicer,
  yieldToMain,
} from '../../../../runtime/async/src/timeSlice'
import {
  clipboardRows,
  GRID_CLIPBOARD_TYPE,
  LEGACY_CLIPBOARD_TYPE,
  type ClipUnits,
  parseClipboardValues,
} from './clipboard'
import {
  numericUnit,
  unitText,
  type NumericColumn,
} from '../../../value-format/src/numericUnit'
import { readHtmlValues, type HtmlRow } from './htmlValues'
import { cellSelectionLabels } from './labels'
import { isPassedRow, startOperationWait, withTargetRows } from './targetRows'
import type { ParseClipboard } from './types'

interface Bounds {
  minRowIndex: number
  maxRowIndex: number
  minColumnIndex: number
  maxColumnIndex: number
}

interface PasteRow {
  id: string
  groupingColumnId?: string
  getIsGrouped?: () => boolean
}

interface PasteTable {
  options: {
    locale?: string
    cellSelectionPaste?: boolean
    cellSelectionParseClipboard?: ParseClipboard
  }
  getCellSelectionBounds?: () => Bounds[]
  getCellSelectionColumnIndexes?: () => Record<string, number>
  getColumn: (id: string) =>
    | (NumericColumn & {
        getServiceColumn: () => ServiceColumnInfo | undefined
      })
    | undefined
  setCellSelection?: (updater: (old: unknown[]) => unknown[]) => void
}

/** Буфер одной вставки: значения своего формата или текст для разбора. */
type Clip =
  | ({ kind: 'values'; rows: unknown[][] } & ClipUnits)
  | { kind: 'text'; rows: string[][]; html?: HtmlRow[] }

/** Вставка включена: интерфейс выделения, аргумент `paste` и исполнитель записи. */
export const canPaste = (table: unknown) => {
  const t = table as PasteTable
  return t.options.cellSelectionPaste === true && !!cellWriterOf(table)
}

export const columnOrderOf = (t: PasteTable): string[] => {
  const ids: string[] = []
  for (const [id, index] of Object.entries(
    t.getCellSelectionColumnIndexes?.() ?? {},
  ))
    ids[index] = id
  return ids
}

interface Target {
  /** Строки целей по порядку: id и место в списке. */
  rows: { id: string; index: number }[]
  columns: string[]
  /** Строк буфера, которые не вошли: конец списка. */
  rowsCut: number
  /** Высота и ширина записываемого блока — буфер или его повтор. */
  height: number
  width: number
}

/**
 * Размер записываемого блока (WR6): от одной ячейки — размер буфера; кратно — повтор; иначе один
 * раз от левого верхнего угла.
 */
const sizeOf = (bound: Bounds, clipHeight: number, clipWidth: number) => {
  const boundHeight = bound.maxRowIndex - bound.minRowIndex + 1
  const boundWidth = bound.maxColumnIndex - bound.minColumnIndex + 1
  const single = boundHeight === 1 && boundWidth === 1
  const tiles =
    !single && boundHeight % clipHeight === 0 && boundWidth % clipWidth === 0
  return {
    height: tiles ? boundHeight : clipHeight,
    width: tiles ? boundWidth : clipWidth,
  }
}

/**
 * Цели вставки от прямоугольника (WR8, WR9): служебные колонки, строки-группы и удалённые строки
 * места не занимают; список кончился — остаток буфера не вставляется.
 */
const targetOf = (
  table: unknown,
  bound: Bounds,
  columns: readonly string[],
  { height, width }: { height: number; width: number },
  rowAt: (index: number) => PasteRow | undefined,
): Target => {
  const t = table as PasteTable
  const source = rowSourceOf<PasteRow>(table)
  // У клиента берём готовый список один раз: `at` заново обращается к движку строк.
  const clientRows = source.keyByIndex ? undefined : source.rows?.()
  const count = clientRows?.length ?? source.count()

  const targetColumns: string[] = []
  for (
    let c = bound.minColumnIndex;
    c < columns.length && targetColumns.length < width;
    c++
  ) {
    const id = columns[c]
    if (id && !t.getColumn(id)?.getServiceColumn()) targetColumns.push(id)
  }

  const rows: { id: string; index: number }[] = []
  for (let r = bound.minRowIndex; r < count && rows.length < height; r++) {
    const row = clientRows ? clientRows[r] : rowAt(r)
    if (!row) break
    if (isPassedRow(table, row)) continue
    rows.push({ id: row.id, index: r })
  }
  return {
    rows,
    columns: targetColumns,
    rowsCut: Math.max(0, height - rows.length),
    height,
    width,
  }
}

/**
 * Изменения ячеек цели: буфер по кругу, если цель — его повтор; короткая строка — пусто.
 * Кусками с уступкой потока: буфер бывает в сотни тысяч ячеек (ADR 0219, §10).
 */
const changesOf = async (
  table: PasteTable,
  target: Target,
  clip: Clip,
  clipWidth: number,
  changes: CellWrite[],
) => {
  const slice = timeSlicer()
  for (let r = 0; r < target.rows.length; r++) {
    if (r % 256 === 255) await slice()
    const row = target.rows[r]!
    const sourceIndex = r % clip.rows.length
    const source = clip.rows[sourceIndex]!
    const scales =
      clip.kind === 'values' ? clip.percent?.[sourceIndex] : undefined
    const measures =
      clip.kind === 'values' ? clip.measure?.[sourceIndex] : undefined
    const currencies =
      clip.kind === 'values' ? clip.currency?.[sourceIndex] : undefined
    target.columns.forEach((columnId, c) => {
      const index = c % clipWidth
      const exact =
        clip.kind === 'text'
          ? clip.html?.[sourceIndex]?.metadata[index]
          : undefined
      if (exact && exact.kind !== 'numeric') {
        const targetColumn = table.getColumn(columnId)
        const type = targetColumn?.getDataType?.()
        if (
          type?.base === exact.kind &&
          !type.definition.parseDate &&
          !type.definition.parseValue &&
          !targetColumn?.columnDef?.lookup &&
          !targetColumn?.columnDef?.parseValue
        ) {
          changes.push({
            rowId: row.id,
            columnId,
            value:
              exact.value instanceof Date
                ? new Date(exact.value.getTime())
                : exact.value,
          })
        } else
          changes.push({
            rowId: row.id,
            columnId,
            text: String(source[index] ?? ''),
          })
        return
      }
      if (clip.kind === 'text') {
        const destination = exact && table.getColumn(columnId)
        const type = destination?.getDataType?.()
        const from = exact?.unit
        const to = numericUnit(destination)
        if (
          !exact ||
          (type?.base !== 'number' && type?.base !== 'numberString') ||
          destination?.columnDef?.lookup ||
          destination?.columnDef?.parseValue ||
          type.definition.parseValue ||
          typeof from !== typeof to ||
          (typeof from === 'object' &&
            typeof to === 'object' &&
            'currency' in from !== 'currency' in to)
        ) {
          changes.push({
            rowId: row.id,
            columnId,
            text: String(source[index] ?? ''),
          })
          return
        }
        if (
          !from &&
          (type.base === 'number') !== (typeof exact.value === 'number')
        ) {
          changes.push({
            rowId: row.id,
            columnId,
            text: unitText(exact.value, 'points', table.options.locale),
          })
          return
        }
      }
      const item = exact?.value ?? source[index]
      const unit = exact?.unit
      const scale = typeof unit === 'string' ? unit : scales?.[index]
      const currency =
        typeof unit === 'object' && 'currency' in unit
          ? unit.currency
          : currencies?.[index]
      const measure =
        typeof unit === 'object' && 'measure' in unit
          ? unit.measure
          : measures?.[index]
      if (
        (scale === 'ratio' || scale === 'points' || currency || measure) &&
        (typeof item === 'number' || typeof item === 'string')
      ) {
        const destination = table.getColumn(columnId)
        const to = numericUnit(destination)
        const sameType =
          destination?.getDataType?.()?.base === 'numberString'
            ? typeof item === 'string'
            : typeof item === 'number'
        if (typeof to === 'object') {
          const money = 'currency' in to
          const sourceUnit = money ? currency : measure
          const destinationUnit = money ? to.currency : to.measure
          if (
            typeof sourceUnit === 'string' &&
            (sourceUnit !== destinationUnit || !sameType)
          ) {
            // Передаём несовпадающий исходный код в штатный разбор, включая пользовательский parseValue.
            const amount = unitText(item, to, table.options.locale)
            changes.push({
              rowId: row.id,
              columnId,
              text:
                sourceUnit === destinationUnit
                  ? amount
                  : amount + ' ' + sourceUnit,
            })
            return
          }
        }
        if (
          typeof to === 'string' &&
          (scale === 'ratio' || scale === 'points') &&
          (to !== scale || !sameType)
        ) {
          changes.push({
            rowId: row.id,
            columnId,
            text: unitText(item, scale, table.options.locale),
          })
          return
        }
      }
      changes.push({ rowId: row.id, columnId, value: item ?? null })
    })
  }
}

/** Разобрать текст буфера кусками. */
const parseSliced = async (text: string) => {
  const slice = timeSlicer()
  const rows: string[][] = []
  for (const row of clipboardRows(text)) {
    rows.push(row)
    if (rows.length % 256 === 0) await slice()
  }
  return rows
}

/** Выделение — записанный прямоугольник, опорная ячейка — его левый верхний угол (WR6). */
const selectTarget = (table: unknown, target: Target) => {
  const t = table as PasteTable
  const first = target.rows[0]
  const last = target.rows.at(-1)
  const left = target.columns[0]
  const right = target.columns.at(-1)
  if (!first || !last || !left || !right) return
  const byIndex = rowSourceOf(table).keyByIndex === true
  t.setCellSelection?.(() => [
    byIndex
      ? {
          anchorRowIndex: first.index,
          focusRowIndex: last.index,
          anchorColumnId: left,
          focusColumnId: right,
        }
      : {
          anchorRowId: first.id,
          focusRowId: last.id,
          anchorColumnId: left,
          focusColumnId: right,
        },
  ])
}

/** Разложить буфер по выделению и записать. */
const pasteClip = async (
  table: unknown,
  clip: Clip,
  source: 'keyboard' | 'pointer' | 'api',
) => {
  const t = table as PasteTable
  const bounds = t.getCellSelectionBounds?.() ?? []
  const height = clip.rows.length
  const width = clip.rows.reduce((max, row) => Math.max(max, row.length), 0)
  if (bounds.length === 0 || height === 0 || width === 0) return
  const columns = columnOrderOf(t)
  const server = serverRowModelReason(table)
  // Одно значение — во все диапазоны мультивыделения, иначе — в активный (WR7).
  const single = height === 1 && width === 1
  const ranges = single ? bounds : [bounds.at(-1)!]
  const sizes = ranges.map(bound => sizeOf(bound, height, width))
  reportAction(table, {
    plugin: 'cellSelection',
    action: 'paste',
    detail: { rows: height, columns: width },
    source,
  })
  // Цели в незагруженных строках серверной модели — после догрузки (ADR 0219, §7, WR28).
  await withTargetRows(
    table,
    'paste',
    ranges.map((bound, i) => ({
      from: bound.minRowIndex,
      need: sizes[i]!.height,
    })),
    async rows => {
      const targets = ranges.map((bound, i) =>
        targetOf(table, bound, columns, sizes[i]!, rows.at),
      )
      const cellCount = targets.reduce(
        (count, target) => count + target.rows.length * target.columns.length,
        0,
      )
      // Большой буфер: после сбора целей новая задача строит изменения ячеек.
      if (cellCount > DEFAULT_WRITE_LIMITS.max) await yieldToMain()
      const changes: CellWrite[] = []
      for (const target of targets)
        await changesOf(t, target, clip, width, changes)
      if (server) {
        const current = columnOrderOf(t)
        if (
          current.length !== columns.length ||
          current.some((id, index) => id !== columns[index])
        ) {
          announceLabel(table, all =>
            all.announceActionCancelled(all.actionPaste),
          )
          return
        }
      }
      const cut = targets[0]!.rowsCut
      const pasted = writeCells(table, changes, {
        source: 'paste',
        ...(rows.rows && { rows: rows.rows }),
      })
      if (!pasted) return
      if (!single) selectTarget(table, targets[0]!)
      if (cut > 0)
        announceLabel(table, all =>
          cellSelectionLabels(all).announcePasteCut(height - cut, height),
        )
      await pasted
    },
    () => void pasteClip(table, clip, source),
  )
}

/**
 * Вставить буфер: свой формат главнее текста; хук `parseClipboard` решает сам — его ответ
 * `null` отменяет вставку.
 */
export const pasteData = async (
  table: unknown,
  data: { text: string; html: string; grid?: string; legacy?: string },
  source: 'keyboard' | 'pointer' | 'api',
) => {
  if (!canPaste(table)) return
  const hook = (table as PasteTable).options.cellSelectionParseClipboard
  if (hook) {
    // Новая вставка главнее ждущей: прежний вопрос и ожидание снимаются.
    cancelPending(table, { kind: 'paste' })
    const hookWait = startOperationWait(table, 'paste', { text: data.text })
    const answer = hook(
      { text: data.text, html: data.html },
      { signal: hookWait.signal, confirm: hookWait.confirm },
    )
    let rows: string[][] | null | undefined
    if (isThenable(answer)) rows = await hookWait.wait(answer)
    else {
      hookWait.close()
      rows = answer
    }
    if (!rows) return
    await pasteClip(table, { kind: 'text', rows }, source)
    return
  }
  const values =
    parseClipboardValues(data.grid) ?? parseClipboardValues(data.legacy)
  if (values) {
    await pasteClip(table, { kind: 'values', ...values }, source)
    return
  }
  if (!data.text) return
  const html = readHtmlValues(data.html, data.text)
  await pasteClip(
    table,
    {
      kind: 'text',
      rows: html ? html.map(row => row.texts) : await parseSliced(data.text),
      html,
    },
    source,
  )
}

/** Ввод в поле — правки, поиска в ячейке: вставка в него, а не в ячейки. */
export const isTextField = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT')

/** Событие `paste` над телом (ADR 0219, WR1): поле правки и шапку не трогаем. */
export const pasteOnEvent = (event: ClipboardEvent, table: unknown) => {
  if (!canPaste(table) || !event.clipboardData || isTextField(event.target))
    return
  event.preventDefault()
  void pasteData(
    table,
    {
      text: event.clipboardData.getData('text/plain'),
      html: event.clipboardData.getData('text/html'),
      grid: event.clipboardData.getData(GRID_CLIPBOARD_TYPE),
      legacy: event.clipboardData.getData(LEGACY_CLIPBOARD_TYPE),
    },
    'keyboard',
  )
}

// Read both representations from one item so a clipboard change cannot mix them.
async function readMenuData() {
  const clipboard = navigator.clipboard
  if (typeof clipboard.read === 'function') {
    try {
      const items = await clipboard.read()
      const item = items.find(candidate =>
        candidate.types.includes('text/plain'),
      )
      if (item) {
        const text = await (await item.getType('text/plain')).text()
        if (item.types.includes('text/html')) {
          try {
            const blob = await item.getType('text/html')
            if (blob.size <= 8 * 1024 * 1024)
              return { text, html: await blob.text() }
          } catch {
            // The browser may refuse just the HTML representation.
          }
        }
        return { text, html: '' }
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'NotAllowedError')
        throw error
    }
  }
  return { text: await clipboard.readText(), html: '' }
}

/**
 * «Вставить» из меню (WR17): асинхронный Clipboard API — браузер спросит разрешение; отказ —
 * объявление с подсказкой о Ctrl+V.
 */
export const pasteFromMenu = async (table: unknown) => {
  let data
  try {
    data = await readMenuData()
  } catch {
    const labels = announcerLabels(table) ?? ENGLISH_LABELS
    writeServerAction(table, status => ({
      ...status,
      failed: {
        kind: 'paste',
        attempt: (readServerAction(table).failed?.attempt ?? 0) + 1,
        error: new Error(cellSelectionLabels(labels).pasteDenied),
        retry: () => void pasteFromMenu(table),
      },
    }))
    return
  }
  await pasteData(table, data, 'pointer')
}
