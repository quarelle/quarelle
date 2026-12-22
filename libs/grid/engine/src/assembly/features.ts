/**
 * Presence-based сборка набора фич. Свёртка: always-on
 * `commonFeature` + слоты активных записей → один объект → `tableFeatures()`.
 *
 * Компромисс по типам: полностью динамический массив теряет статическую валидацию
 * слотов v9. Здесь тип итога — пересечение слотов записей (+ commonFeature);
 * рантайм-валидацию делает `tableFeatures()`. Типобезопасный путь для
 * фиксированного набора — литерал (см. использование в тестах).
 */
import { setActionOwner } from '../actions/actionOwners'
import {
  type KeyboardAction,
  registerKeyboardActionsInto,
  sortKeyboardActionsByPriority,
} from '../navigation/keyboardActions'
import type { ColumnTransform } from '../columns/columnTransforms'
import type { StatusIndicator } from '../panels/statusIndicators'
import type { ViewSettingsSection } from '../panels/viewSettings'
import {
  columnGroupingFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  tableFeatures,
} from '@tanstack/react-table'

import { commonFeature } from './commonFeature'
import { expandIncludedModels } from '../extensions/pluginModels'
import { actionStatusFeature } from '../actions/headerActions/actionStatusFeature'
import { failuresFeature } from '../actions/failures/failuresFeature'
import { draftsFeature } from '../actions/drafts/draftsFeature'
import { flashFeature } from '../flashes/flashFeature'
import { highlightFeature } from '../highlights/highlightFeature'
import { createIncrementalCoreRowModel } from '../rows/incrementalCoreRowModel'
import { scrollToRowFeature } from '../scroll/scrollToRowFeature'
import { serverActionFeature } from '../actions/serverActions/serverActionFeature'
import type { ServiceColumn } from './createColumns'
import {
  createEmptyRenderSlots,
  registerSlotInto,
  type RenderSlots,
} from './createSlots'
import {
  createEmptySlotActions,
  registerSlotActionInto,
} from '../actions/headerActions'
import type {
  ContextMenuAction,
  SlotActionMenu,
  SlotActions,
} from '../actions/headerActions/types'
import type { NarrowMap } from './effectiveState'
import type { StubEntry } from '../stubs'
import type { DraftKind } from '../actions/drafts/drafts'
import type { LabelSet } from '../localization'
import { type ActionCatalog, foldActionCatalog } from '../actions/actions'
import { CORE_ACTIONS } from '../actions/actions/coreActions'
import {
  type FoldedWrappers,
  createEmptyWrappers,
  registerWrappersInto,
} from '../extensions/pluginWrappers'
import {
  type FoldedBody,
  createEmptyBody,
  registerBodyInto,
} from '../extensions/bodyContributions'
import {
  reportPluginError,
  type PluginDiagnosticSource,
} from '../extensions/pluginDiagnostics'

import type { TablePlugin, PluginEntry } from '../extensions/pluginEntry'

export type {
  TablePlugin,
  PluginEntry,
  PluginReconcileContext,
} from '../extensions/pluginEntry'

/** Свёрнутая из записей конфигурация — уходит в опции таблицы / сборку колонок. */
export interface FoldedEntryConfig {
  options: Record<string, unknown>
  slots: RenderSlots
  slotActions: SlotActions
  contextMenuActions: ContextMenuAction[]
  /** Заглушки пустой таблицы активных записей (ADR 0123). */
  stubEntries: StubEntry[]
  /** Виды черновиков активных записей (ADR 0178). */
  draftKinds: DraftKind[]
  /** Подписи всех присутствующих записей (ADR 0182, §8). */
  labelSets: LabelSet[]
  /** Справочник действий: ядро и все присутствующие записи (ADR 0182). */
  actionCatalog: ActionCatalog
  /** Повторно объявленные действия (ADR 0182, AN1). */
  actionDuplicates: string[]
  keyboardActions: KeyboardAction[]
  /** Преобразования колонок включённых записей (ADR 0204, §2). */
  columnTransforms: ColumnTransform[]
  /** Разделы «Настроек вида» включённых записей (ADR 0215). */
  viewSettingsSections: ViewSettingsSection[]
  statusIndicators: StatusIndicator[]
  actionMenu: SlotActionMenu
  serviceColumns: ServiceColumn[]
  setups: NonNullable<PluginEntry['setup']>[]
  /** Сужения срезов состояния активных записей, по ключу среза (ADR 0039). */
  narrow: NarrowMap
  /** Все присутствующие записи, включая `enabled: false`. */
  pluginDiagnostics: PluginDiagnosticSource[]
  wrappers: FoldedWrappers
  body: FoldedBody
}

const isActive = (entry: PluginEntry) => entry.enabled !== false

/**
 * Дубли `id` среди записей. `id` — единый ключ scope: hook-слайс, локальный state-слайс,
 * генерируемая state-фича и id слотов. Дубль молча перезаписывает их («последний
 * победил»), поэтому ядро дев-варнит (DP5).
 */
export const findDuplicatePluginIds = (
  entries: readonly PluginEntry[],
): string[] => {
  const seen = new Set<string>()
  const duplicates = new Set<string>()
  for (const entry of entries) {
    if (seen.has(entry.id)) {
      duplicates.add(entry.id)
    }
    seen.add(entry.id)
  }
  return [...duplicates]
}

/** Перезапись опции или хука чужим плагином: `from` задал, `to` перезаписал. */
export interface PluginOverwrite {
  kind: 'option' | 'hook'
  key: string
  from: string
  to: string
}

/**
 * Перезаписи опций таблицы и хуков записями с другим `id` (ADR 0140). Значение — по-прежнему
 * от последней записи; дубль `id` предупреждает DP5.
 */
export const findPluginOverwrites = (
  plugins: readonly PluginEntry[],
): PluginOverwrite[] => {
  const overwrites: PluginOverwrite[] = []
  const owners = {
    option: new Map<string, string>(),
    hook: new Map<string, string>(),
  }
  const values = {
    option: new Map<string, unknown>(),
    hook: new Map<string, unknown>(),
  }
  const check = (
    kind: PluginOverwrite['kind'],
    source: object | undefined,
    id: string,
  ) => {
    for (const [key, value] of Object.entries(source ?? {})) {
      const from = owners[kind].get(key)
      // Одинаковое значение — не перезапись: общая опция фильтров и поиска `filterFromLeafRows`.
      if (
        from !== undefined &&
        from !== id &&
        !Object.is(values[kind].get(key), value)
      ) {
        overwrites.push({ kind, key, from, to: id })
      }
      owners[kind].set(key, id)
      values[kind].set(key, value)
    }
  }
  for (const entry of expandIncludedModels(plugins).entries) {
    check('option', entry.options, entry.id)
    if (isActive(entry)) check('hook', entry.hooks, entry.id)
  }
  return overwrites
}

/**
 * Чистая свёртка активных записей в опции таблицы. Порядок фолда = порядок
 * записей, как в императивной регистрации. Используется и `useCreateTable`, и
 * headless-тестами.
 */
export const foldEntries = (
  plugins: readonly PluginEntry[],
): FoldedEntryConfig => {
  // Модели, которые несут интерфейсы, — свои записи (ADR 0120); раскрытый набор не меняется.
  const { entries } = expandIncludedModels(plugins)
  const options: Record<string, unknown> = {}
  const slots = createEmptyRenderSlots()
  const slotActions = createEmptySlotActions()
  const contextMenuActions: ContextMenuAction[] = []
  const stubEntries: StubEntry[] = []
  const draftKinds: DraftKind[] = []
  const labelSets: LabelSet[] = []
  const actionOwners: Parameters<typeof foldActionCatalog>[0][number][] = [
    { id: 'core', actions: CORE_ACTIONS },
  ]
  const keyboardActions: KeyboardAction[] = []
  const columnTransforms: ColumnTransform[] = []
  const viewSettingsSections: ViewSettingsSection[] = []
  const statusIndicators: StatusIndicator[] = []
  const actionMenu: SlotActionMenu = {}
  const serviceColumns: ServiceColumn[] = []
  const setups: NonNullable<PluginEntry['setup']>[] = []
  const pluginDiagnostics: PluginDiagnosticSource[] = []
  const narrow: NarrowMap = {}
  const wrappers = createEmptyWrappers()
  const body = createEmptyBody()

  for (const entry of entries) {
    if (!entry.includedBy) {
      pluginDiagnostics.push({
        id: entry.id,
        enabled: entry.enabled,
        diagnose: entry.diagnose,
        reason: entry.inertReason,
      })
    }

    // Опции берём от ВСЕХ присутствующих записей (в т.ч. enabled:false) — фабрика
    // отключённого плагина эмитит enable*:false, гася свою (всегда-присутствующую в
    // наборе) фичу. Слоты/колонки/действия/setup — только у активных (реактивный UI).
    // Опции модели выставляет только её запись (ADR 0120): от порядка они не зависят.
    Object.assign(options, entry.options)

    // Ключи словаря выключенного плагина — тоже ключи таблицы: словарь приложения их знает.
    for (const set of entry.labels ?? [])
      if (!labelSets.includes(set)) labelSets.push(set)
    // Действия выключенного плагина — тоже: его отказы и черновики остаются названными.
    actionOwners.push({
      id: entry.id,
      actions: entry.actions,
      named: [
        ...(entry.slotActions ?? []),
        ...(entry.contextMenuActions ?? []),
      ],
    })

    // Сужение — тоже от всех записей: выключенный плагин гасит свой срез (фильтры —
    // ADR 0045), не теряя сохранённого значения.
    for (const [key, fn] of Object.entries(entry.narrow ?? {})) {
      ;(narrow[key] ??= []).push(fn)
    }

    // Обёртки тела и шапки — и у выключенной записи: начатая сессия доживает до отмены.
    registerWrappersInto(wrappers, entry.wrappers, isActive(entry))

    if (!isActive(entry)) {
      continue
    }

    registerBodyInto(body, entry.body)

    entry.slots?.forEach(slot =>
      registerSlotInto(slots, { ...slot, pluginId: entry.id }),
    )
    entry.slotActions?.forEach(action => {
      setActionOwner(action, entry.id)
      registerSlotActionInto(slotActions, action)
    })
    // Пункты контекстного меню собираем в общий список (дедуп по id — последний
    // побеждает); порядок/видимость резолвятся при открытии (resolveVisibleActions).
    entry.contextMenuActions?.forEach(action => {
      setActionOwner(action, entry.id)
      const index = contextMenuActions.findIndex(a => a.id === action.id)
      if (index === -1) {
        contextMenuActions.push(action)
      } else {
        contextMenuActions[index] = action
      }
    })

    if (entry.stubs) stubEntries.push(...entry.stubs)
    for (const kind of entry.draftKinds ?? []) {
      setActionOwner(kind, entry.id)
      draftKinds.push(kind)
    }

    entry.keyboardActions?.forEach(action => setActionOwner(action, entry.id))
    registerKeyboardActionsInto(keyboardActions, entry.keyboardActions)
    if (entry.columnTransforms) columnTransforms.push(...entry.columnTransforms)
    if (entry.viewSettingsSections)
      viewSettingsSections.push(...entry.viewSettingsSections)
    if (entry.statusIndicators) statusIndicators.push(...entry.statusIndicators)

    if (entry.column) {
      serviceColumns.push({ ...entry.column, pluginId: entry.id })
    }

    const { setup, id } = entry
    if (setup) {
      // Падение setup одного плагина не мешает остальным (ADR 0037, PE3).
      setups.push(table => {
        try {
          return setup(table)
        } catch (error) {
          reportPluginError(table, id, error)
          return undefined
        }
      })
    }

    if (entry.actionMenu) {
      const { slots: menuSlots, mode, threshold } = entry.actionMenu
      menuSlots.forEach(slot => {
        actionMenu[slot] = { mode, threshold }
      })
    }
  }

  return {
    options,
    slots,
    slotActions,
    contextMenuActions,
    stubEntries,
    draftKinds,
    labelSets,
    ...(() => {
      const { catalog, duplicates } = foldActionCatalog(actionOwners)
      return { actionCatalog: catalog, actionDuplicates: duplicates }
    })(),
    keyboardActions: sortKeyboardActionsByPriority(keyboardActions),
    columnTransforms,
    viewSettingsSections,
    statusIndicators: [...new Set(statusIndicators)],
    actionMenu,
    serviceColumns,
    setups,
    narrow,
    pluginDiagnostics,
    wrappers,
    body,
  }
}

/**
 * Живая свёртка hook-слайсов активных записей. В отличие от `foldEntries`,
 * вызывается КАЖДЫЙ рендер (не мемоизируется по сигнатуре набора): бизнес-колбэки
 * должны быть актуальны на момент вызова через `table.getHooks()`. No-op дефолты и
 * дедуп по scope подкладывает `resolveHooks`.
 */
export const foldHooks = (
  entries: readonly PluginEntry[],
): Record<string, unknown> => {
  const hooks: Record<string, unknown> = {}
  // Хуки модели, которую несёт интерфейс, — в её scope (ADR 0120).
  for (const entry of expandIncludedModels(entries).entries) {
    if (isActive(entry) && entry.hooks) {
      Object.assign(hooks, entry.hooks)
    }
  }
  return hooks
}

type UnionToIntersection<U> = (
  U extends unknown ? (x: U) => void : never
) extends (x: infer I) => void
  ? I
  : never

// Запись без `features` даёт `{}` и не обнуляет вывод остальных записей.
type EntryFeatures<E> = E extends { features?: infer F }
  ? NonNullable<F>
  : never

type MergeFeatures<T extends readonly TablePlugin[]> = UnionToIntersection<
  EntryFeatures<T[number]>
>

/**
 * The feature-set type: the always-on `commonFeature` + `columnOrderingFeature` (the grid always
 * needs column order and indexes — getIndex/getIsFirstColumn/getIsLastColumn) + entry slots.
 */
export type GridFeatures<T extends readonly TablePlugin[]> = {
  commonFeature: typeof commonFeature
  actionStatusFeature: typeof actionStatusFeature
  failuresFeature: typeof failuresFeature
  draftsFeature: typeof draftsFeature
  highlightFeature: typeof highlightFeature
  flashFeature: typeof flashFeature
  scrollToRowFeature: typeof scrollToRowFeature
  serverActionFeature: typeof serverActionFeature
  columnOrderingFeature: typeof columnOrderingFeature
  columnVisibilityFeature: typeof columnVisibilityFeature
  columnPinningFeature: typeof columnPinningFeature
  columnSizingFeature: typeof columnSizingFeature
  columnGroupingFeature: typeof columnGroupingFeature
} & MergeFeatures<T>

/**
 * Собрать набор фич из записей. Отсеивает `enabled: false`, вклеивает always-on
 * `commonFeature` + `columnOrderingFeature`, сливает слоты и прогоняет через
 * `tableFeatures()`.
 */
export const buildGridFeatures = <const T extends readonly PluginEntry[]>(
  entries: T,
): GridFeatures<T> => {
  const merged: Record<string, unknown> = {
    commonFeature,
    actionStatusFeature,
    failuresFeature,
    draftsFeature,
    highlightFeature,
    flashFeature,
    scrollToRowFeature,
    serverActionFeature,
    columnOrderingFeature,
    columnVisibilityFeature,
    columnPinningFeature,
    columnSizingFeature,
    columnGroupingFeature,
    // Смена data — из прежней модели (ADR 0194); плагин может подменить модель ядра.
    coreRowModel: createIncrementalCoreRowModel(),
  }

  // Фичи ВСЕХ присутствующих записей (в т.ч. enabled:false): набор фич фиксируется
  // на маунте useTable, поэтому рантайм-включение плагина не добавит фичу. Держим
  // фичу всегда, а поведение гейтим опцией
  // (enable*:false у отключённого плагина — foldEntries эмитит её от всех записей).
  for (const entry of expandIncludedModels(entries).entries) {
    Object.assign(merged, entry.features)
  }

  return tableFeatures(merged as never) as GridFeatures<T>
}
