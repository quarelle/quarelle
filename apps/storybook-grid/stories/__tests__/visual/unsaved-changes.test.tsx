import axe from 'axe-core'
import { commands, server, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { describe, expect, test } from 'vitest'

import { type Draft, useCreateTable, DataGrid } from '@quarelle/core'
import {
  cellEditing,
  type CellEditBatch,
  columnFiltering,
  failureLog,
  unsavedChanges,
} from '@quarelle/plugins'
import { contrastChecks } from '../../../../../examples/storybook/shared/__tests__/contrastChecks'
import {
  AXE_OPTIONS,
  inBothThemes,
} from '../../../../../examples/storybook/shared/__tests__/visual/a11y-helpers'
import { cellEditingLabels } from '../../../../../libs/plugins/features/cell-editing/src/labels'
import { humanClick, pointTo } from '../helpers'
import { tableLabels } from '../labels'
import { waitForGrid } from './core-helpers'
import { unsavedChangesLabels } from '../../../../../libs/plugins/features/unsaved-changes/src/labels'
import { columnFilteringLabels } from '../../../../../libs/plugins/features/column-filtering/src/labels'

// Пульт черновиков (ADR 0178, §8; DR11): кнопка тулбара со счётчиком, поповер черновиков,
// переход к цели, применение, сбрасывание, «Применить всё» и «Сбросить всё».

const COLUMNS = [
  { id: 'name', accessorKey: 'name', header: 'Name', size: 240 },
  { id: 'city', accessorKey: 'city', header: 'City', size: 240 },
]
const DATA = Array.from({ length: 20 }, (_, i) => ({
  id: String(i),
  name: `Name ${i}`,
  city: i % 2 ? 'Rome' : 'Paris',
}))

interface Api {
  getDrafts: () => readonly Draft[]
  setDraft: (draft: Draft) => void
}

let api: Api
const requests: unknown[] = []

const Grid = () => {
  const table = useCreateTable({
    columns: COLUMNS as never,
    data: DATA,
    getRowId: (row: (typeof DATA)[number]) => row.id,
    dataMode: { filtering: 'server' },
    plugins: [
      columnFiltering({
        onFilterChange: (filters: unknown) => {
          requests.push(filters)
          return Promise.resolve()
        },
      }),
      unsavedChanges(),
    ] as never,
  })
  api = table as unknown as Api
  return (
    <div style={{ width: 760, height: 480 }}>
      <DataGrid table={table as never} height={440} />
    </div>
  )
}

const draftOn = (column: string, value: string): Draft => ({
  kind: 'columnFilter',
  target: { column },
  value: { operator: 'contains', value },
})

const button = () =>
  document.querySelector<HTMLElement>('[data-testid="unsaved-changes-button"]')
const popover = () =>
  document.querySelector<HTMLElement>('[data-testid="unsaved-changes"]')
const entries = () => [
  ...(popover()?.querySelectorAll<HTMLElement>('[data-draft-kind]') ?? []),
]
const entryOf = (text: string) =>
  entries().find(entry => entry.textContent?.includes(text))!
const actionOf = (entry: HTMLElement, action: string) =>
  entry.querySelector<HTMLElement>(`button[data-action="${action}"]`)!
const footer = (action: string) =>
  popover()!.querySelector<HTMLElement>(`button[data-action="${action}"]`)!
const count = () => {
  const bubble = button()!.querySelector('[data-active-indicator]')
  return bubble?.getAttribute('data-shown') === 'true'
    ? bubble.textContent
    : '0'
}
const filterActive = (column: string) =>
  !!document.querySelector(
    `.data-grid__head-cell[data-column-id="${column}"] .column-filter__button[data-active]`,
  )
const columnFlashed = (column: string) =>
  !!document.querySelector(
    `.data-grid__head-cell[data-column-id="${column}"][data-column-flash]`,
  )

const openPanel = async () => {
  if (popover()) return
  await humanClick(button()!)
  await expect.poll(popover).not.toBeNull()
  // До конца въезда нажатие попадает на соседнюю кнопку.
  await settled(popover()!)
}

/** Уход поповера на медленном движке длится дольше обычного ожидания. */
const panelClosed = () => expect.poll(popover, { timeout: 5000 }).toBeNull()

const mount = async () => {
  requests.length = 0
  const screen = await render(<Grid />)
  await waitForGrid()
  await expect.poll(button).not.toBeNull()
  return screen
}

describe('Пульт черновиков (ADR 0178)', () => {
  test('DR11: плагин unsavedChanges() — кнопка тулбара со счётчиком; поповер — список с переходом к цели нажатием на запись, «Применить», «Сбросить» у записи и «Применить всё», «Сбросить всё» внизу; переход и применение закрывают поповер', async () => {
    // Вспышка растянута: обычная короче закрытия пульта на медленном движке.
    const screen = await mount()
    document
      .querySelector<HTMLElement>('[data-qrl-grid]')!
      .style.setProperty('--qrl-comp-flash-duration', '5s')
    try {
      // Без черновиков: без счётчика, пустой пульт — компактная заглушка.
      expect(count()).toBe('0')
      expect(button()!.getAttribute('aria-label')).toBe(
        unsavedChangesLabels(tableLabels).unsavedChanges,
      )
      await openPanel()
      expect(
        popover()!.querySelector('[data-testid="unsaved-changes-empty"]')
          ?.textContent,
      ).toContain(unsavedChangesLabels(tableLabels).unsavedChangesEmpty)
      await userEvent.keyboard('{Escape}')
      await panelClosed()

      api.setDraft(draftOn('name', 'Name 1'))
      api.setDraft(draftOn('city', 'Rome'))
      await expect.poll(count).toBe('2')
      expect(button()!.getAttribute('aria-label')).toBe(
        unsavedChangesLabels(tableLabels).unsavedChangesButton(2),
      )

      // Записи — в разделе фильтров: текст записи — кнопка перехода, колонка и условие, две кнопки с подписями из словаря.
      await openPanel()
      expect(entries()).toHaveLength(2)
      expect(popover()!.textContent).toContain(
        columnFilteringLabels(tableLabels).filters,
      )
      const name = entryOf('Name 1')
      expect(actionOf(name, 'show').textContent).toContain('Name')
      expect(actionOf(name, 'show').textContent).toContain('Name 1')
      for (const [action, label] of [
        ['apply', unsavedChangesLabels(tableLabels).draftApply],
        ['discard', unsavedChangesLabels(tableLabels).draftDiscard],
      ] as const) {
        expect(actionOf(name, action).getAttribute('aria-label')).toBe(label)
      }

      // Переход к цели закрывает пульт и вспыхивает колонку.
      await humanClick(actionOf(name, 'show'))
      await panelClosed()
      await expect.poll(() => columnFlashed('name')).toBe(true)

      // «Сбросить» снимает черновик, пульт остаётся открытым.
      await openPanel()
      await humanClick(actionOf(entryOf('Rome'), 'discard'))
      await expect.poll(() => entries().length).toBe(1)
      expect(popover()).not.toBeNull()
      expect(api.getDrafts()).toHaveLength(1)

      // «Применить» закрывает пульт; условие уходит серверу и действует.
      await humanClick(actionOf(entryOf('Name 1'), 'apply'))
      await panelClosed()
      await expect.poll(() => filterActive('name')).toBe(true)
      expect(requests).toHaveLength(1)
      await expect.poll(count).toBe('0')

      // «Сбросить всё» снимает все, «Применить всё» применяет все.
      api.setDraft(draftOn('city', 'Paris'))
      api.setDraft(draftOn('name', 'Name 2'))
      await openPanel()
      await humanClick(footer('discard-all'))
      await expect.poll(() => api.getDrafts().length).toBe(0)
      expect(popover()).not.toBeNull()
      await userEvent.keyboard('{Escape}')
      await panelClosed()

      api.setDraft(draftOn('city', 'Paris'))
      await openPanel()
      await humanClick(footer('apply-all'))
      await panelClosed()
      await expect.poll(() => filterActive('city')).toBe(true)
      expect(api.getDrafts()).toHaveLength(0)
    } finally {
      await screen.unmount()
    }
    // Холодный WebKit первый раз открывает и закрывает пульт до восьми секунд.
  }, 30_000)
})

// Пульт с тысячей черновиков (ADR 0178, DR56): список виртуализирован.
const MANY_ROWS = Array.from({ length: 1000 }, (_, i) => ({
  id: String(i),
  name: `Name ${i}`,
  city: 'Paris',
}))
const MANY_DRAFTS: Draft[] = [
  ...MANY_ROWS.map((row): Draft => ({
    kind: 'cellValue',
    target: { cell: [row.id, 'name'] },
    value: { value: `New ${row.id}`, text: `New ${row.id}` },
  })),
  draftOn('city', 'Rome'),
]
const ManyGrid = () => {
  const table = useCreateTable({
    columns: COLUMNS as never,
    data: MANY_ROWS,
    getRowId: (row: (typeof MANY_ROWS)[number]) => row.id,
    dataMode: { filtering: 'server' },
    initialDrafts: MANY_DRAFTS,
    plugins: [
      cellEditing({ saveMode: 'manual', onCommitEdits: () => {} } as never),
      columnFiltering({ onFilterChange: () => Promise.resolve() }),
      unsavedChanges(),
    ] as never,
  })
  return (
    <div style={{ width: 760, height: 480 }}>
      <DataGrid table={table as never} height={440} />
    </div>
  )
}

describe('Пульт с тысячей черновиков (ADR 0178)', () => {
  test('DR56: пульт рисует записи окна прокрутки и несколько рядом — при 1000 черновиках в DOM не больше 30 записей; прокрутка до конца показывает последнюю запись и раздел фильтров с заголовком; список изменений данных назван именем пульта, список раздела — заголовком раздела', async () => {
    const screen = await render(<ManyGrid />)
    try {
      await waitForGrid()
      await expect.poll(button).not.toBeNull()
      await openPanel()
      await expect.poll(() => entries().length).toBeGreaterThan(0)
      expect(entries().length).toBeLessThanOrEqual(30)
      // Первая запись — первая правка; список данных назван именем пульта.
      const own = unsavedChangesLabels(tableLabels)
      const dataList = entries()[0]!.closest<HTMLElement>('[role="list"]')!
      expect(entries()[0]!.textContent).toContain('New 0')
      expect(dataList.getAttribute('aria-label')).toBe(own.unsavedChanges)

      // Прокрутка до конца: последняя правка и раздел фильтров с заголовком.
      const scroller = popover()!.querySelector<HTMLElement>(
        '[data-popup-scroller]',
      )!
      for (let i = 0; i < 5; i++) {
        scroller.scrollTop = scroller.scrollHeight
        // eslint-disable-next-line no-await-in-loop
        await new Promise(resolve => requestAnimationFrame(resolve))
      }
      await expect
        .poll(() =>
          entries().some(entry => entry.textContent?.includes('New 999')),
        )
        .toBe(true)
      expect(entries().length).toBeLessThanOrEqual(30)
      const filter = entries().find(
        entry => entry.dataset.draftKind === 'columnFilter',
      )!
      expect(filter).toBeTruthy()
      const filterList = filter.closest<HTMLElement>('[role="list"]')!
      const title = document.getElementById(
        filterList.getAttribute('aria-labelledby')!,
      )!
      expect(title.textContent).toBe(columnFilteringLabels(tableLabels).filters)
      // Заголовок — над записью раздела, запись видна в окне прокрутки.
      expect(title.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        filter.getBoundingClientRect().top + 1,
      )
      const box = scroller.getBoundingClientRect()
      expect(filter.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        box.bottom + 1,
      )
    } finally {
      await screen.unmount()
    }
  })
})

// Вид и поведение записей пульта (ADR 0178, §8; DR42–DR47).
const PEOPLE_COLUMNS = [
  { id: 'name', accessorKey: 'name', header: 'Name', size: 180 },
  { id: 'city', accessorKey: 'city', header: 'City', size: 140 },
  { id: 'note', accessorKey: 'note', header: 'Note', size: 120 },
  {
    id: 'salary',
    accessorKey: 'salary',
    header: 'Salary',
    size: 120,
    dataType: 'number',
  },
  { id: 'team', accessorKey: 'team', header: 'Team', size: 120 },
  { id: 'secret', accessorKey: 'secret', header: 'Secret', size: 120 },
]
const PEOPLE = Array.from({ length: 60 }, (_, i) => ({
  id: String(i),
  name: `Name ${i}`,
  city: 'Paris',
  note: '',
  salary: 1000 + i,
  team: 'Sales',
  secret: 'hidden',
}))

interface PeopleApi extends Api {
  reportFailure: (report: {
    label: string
    target: unknown
    reason?: string
  }) => string
}
let people: PeopleApi
const batches: CellEditBatch[] = []

const PeopleGrid = ({ drafts }: { drafts: Draft[] }) => {
  const table = useCreateTable({
    columns: PEOPLE_COLUMNS as never,
    data: PEOPLE,
    getRowId: (row: (typeof PEOPLE)[number]) => row.id,
    dataMode: { filtering: 'server' },
    initialDrafts: drafts,
    state: { columnVisibility: { secret: false } },
    plugins: [
      cellEditing({
        saveMode: 'manual',
        onCommitEdits: (batch: CellEditBatch) => {
          batches.push(batch)
        },
      } as never),
      columnFiltering({ onFilterChange: () => Promise.resolve() }),
      failureLog(),
      unsavedChanges(),
    ] as never,
  } as never)
  people = table as unknown as PeopleApi
  return (
    <div style={{ width: 760, height: 480 }}>
      <DataGrid table={table as never} height={440} />
    </div>
  )
}

const cellDraft = (row: string, column: string, value: string): Draft => ({
  kind: 'cellValue',
  target: { cell: [row, column] },
  value: { value, text: value },
})
const newRow: Draft = {
  kind: 'rowInsert',
  target: { row: 'new-1' },
  value: {
    values: {
      name: 'Ada',
      city: 'London',
      salary: 12500,
      team: 'Research',
      secret: 'classified',
    },
    index: 1,
    after: '0',
  },
}
const deletedRow: Draft = {
  kind: 'rowDelete',
  target: { row: '4' },
  value: null,
}

const mountPeople = async (drafts: Draft[]) => {
  batches.length = 0
  const screen = await render(<PeopleGrid drafts={drafts} />)
  await waitForGrid()
  await expect.poll(button).not.toBeNull()
  await openPanel()
  await expect.poll(() => entries().length).toBeGreaterThan(0)
  await settled(popover()!)
  return screen
}
/** Два кадра подряд на одном месте: въезд поповера кончился. */
const settled = async (element: HTMLElement) => {
  let last = ''
  await expect
    .poll(async () => {
      await new Promise(resolve => requestAnimationFrame(resolve))
      const { left, top, width, height } = element.getBoundingClientRect()
      const now = [left, top, width, height].join()
      const same = now === last
      last = now
      return same
    })
    .toBe(true)
}
const bubbleOf = (root: Element) =>
  root.querySelector<HTMLElement>('[data-popup-entry]')!
const dotOf = (root: Element) =>
  root.querySelector<HTMLElement>('[data-popup-entry-mark] > *')!
const kindsOf = () => entries().map(entry => entry.dataset.draftKind)
const px = (element: Element, name: 'fontSize' | 'borderTopWidth') =>
  parseFloat(getComputedStyle(element)[name])

describe('Записи пульта (ADR 0178, §8)', () => {
  test('DR42: записи — облачка без разделителей; заголовки мельче записей; облачка и кнопки внизу — на поле поповера от его краёв, полоса прокрутки — через поле от облачков; точка слева, «Применить» и «Сбросить» справа; запись журнала отказов — облачко с точкой отказа', async ({
    skip,
  }) => {
    skip(
      server.browser === 'firefox',
      'Playwright скрывает полосу прокрутки Firefox',
    )
    const FIELD = 4
    let screen = await mountPeople([
      ...Array.from({ length: 12 }, (_, i) =>
        cellDraft(String(i), 'city', 'Lima'),
      ),
      draftOn('name', 'Name'),
    ])
    let surface: string
    try {
      const panel = popover()!.getBoundingClientRect()
      const scroller = popover()!.querySelector<HTMLElement>(
        '[data-popup-scroller]',
      )!
      const bar = scroller.offsetWidth - scroller.clientWidth
      expect(bar).toBeGreaterThan(0)
      const first = bubbleOf(entries()[0]!)
      const second = bubbleOf(entries()[1]!)
      const box = first.getBoundingClientRect()
      const area = scroller.getBoundingClientRect()
      expect(box.left - panel.left).toBeCloseTo(FIELD, 0)
      expect(panel.right - area.right).toBeCloseTo(FIELD, 0)
      expect(area.right - bar - box.right).toBeCloseTo(FIELD, 0)
      expect(second.getBoundingClientRect().top - box.bottom).toBeCloseTo(
        FIELD,
        0,
      )
      surface = getComputedStyle(first).backgroundColor
      expect(surface).not.toBe(getComputedStyle(popover()!).backgroundColor)
      expect(px(entries()[1]!, 'borderTopWidth')).toBe(0)
      expect(px(first, 'borderTopWidth')).toBe(0)
      const bottom = popover()!.querySelector('[data-popup-footer]')!
      expect(px(bottom, 'borderTopWidth')).toBe(0)
      const last = footer('apply-all').getBoundingClientRect()
      expect(panel.right - last.right).toBeCloseTo(FIELD, 0)
      expect(panel.bottom - last.bottom).toBeCloseTo(FIELD, 0)

      // Точка — слева от текста, кнопки — справа: «Применить», за ней «Сбросить».
      const text = first.querySelector('[data-popup-entry-label]')!
      const order = [
        dotOf(first),
        text,
        actionOf(first, 'apply'),
        actionOf(first, 'discard'),
      ].map(element => element.getBoundingClientRect())
      for (let i = 1; i < order.length; i++)
        expect(order[i]!.left).toBeGreaterThanOrEqual(order[i - 1]!.right)

      const title = popover()!.querySelector('[data-popup-level-title]')!
      const entrySize = px(text, 'fontSize')
      expect(px(title, 'fontSize')).toBeLessThan(entrySize)
      scroller.scrollTop = scroller.scrollHeight
      await expect.poll(() => kindsOf()).toContain('columnFilter')
      const filters = entries()
        .find(entry => entry.dataset.draftKind === 'columnFilter')!
        .closest('[role="list"]')!
      const section = document.getElementById(
        filters.getAttribute('aria-labelledby')!,
      )!
      expect(px(section, 'fontSize')).toBeLessThan(entrySize)
    } finally {
      await screen.unmount()
    }

    // Без полосы прокрутки облачко доходит до того же поля справа.
    screen = await mountPeople([cellDraft('0', 'city', 'Lima')])
    try {
      const panel = popover()!.getBoundingClientRect()
      const box = bubbleOf(entries()[0]!).getBoundingClientRect()
      expect(box.left - panel.left).toBeCloseTo(FIELD, 0)
      expect(panel.right - box.right).toBeCloseTo(FIELD, 0)
      const draftDot = getComputedStyle(dotOf(entries()[0]!)).backgroundColor
      await userEvent.keyboard('{Escape}')
      await expect.poll(popover).toBeNull()

      people.reportFailure({
        label: 'Save',
        target: { cell: ['1', 'name'] },
        reason: 'Refused',
      })
      const logButton = () =>
        document.querySelector<HTMLElement>(
          '[data-testid="failure-log-button"]',
        )
      await expect.poll(logButton).not.toBeNull()
      await humanClick(logButton()!)
      const log = () =>
        document.querySelector<HTMLElement>('[data-testid="failure-log"]')
      await expect
        .poll(() => log()?.querySelector('[data-popup-entry]'))
        .toBeTruthy()
      const failure = bubbleOf(log()!)
      expect(getComputedStyle(failure).backgroundColor).toBe(surface)
      const failureDot = getComputedStyle(dotOf(failure)).backgroundColor
      expect(failureDot).not.toBe(draftDot)
      expect(failureDot).not.toBe('rgba(0, 0, 0, 0)')
    } finally {
      await screen.unmount()
    }
  })

  test('DR43: новая строка в пульте — подпись вида, цель и первые три заполненных значения видимых колонок в виде ячейки, остальные — «и ещё N»; пустые и скрытые колонки не считаются', async () => {
    const screen = await mountPeople([newRow])
    try {
      const label = actionOf(entries()[0]!, 'show')
      const salary = [
        ...document.querySelectorAll(
          '.data-grid__container [data-column-id="salary"]',
        ),
      ]
        .map(cell => cell.textContent?.trim())
        .find(text => text?.startsWith('12'))
      expect(salary).toBeTruthy()
      const value = label.querySelector('[data-draft-value]')!.textContent
      expect(value).toBe(
        cellEditingLabels(tableLabels).rowInsertDraftMore(
          `Ada, London, ${salary}`,
          1,
        ),
      )
      expect(label.textContent).toMatch(/^New row Row 2 /)
      expect(document.querySelector('[data-column-id="secret"]')).toBeNull()
      expect(label.textContent).not.toContain('classified')
    } finally {
      await screen.unmount()
    }
  })

  test('DR44: изменения данных — одним списком в порядке появления, без групп по строкам; черновики с целью-колонкой — ниже, разделом с заголовком вида', async () => {
    const screen = await mountPeople([
      cellDraft('6', 'city', 'Lima'),
      draftOn('name', 'Name'),
      deletedRow,
      cellDraft('2', 'city', 'Oslo'),
      cellDraft('6', 'name', 'Zoe'),
    ])
    try {
      expect(kindsOf()).toEqual([
        'cellValue',
        'rowDelete',
        'cellValue',
        'cellValue',
        'columnFilter',
      ])
      const texts = entries().map(entry => entry.textContent)
      expect(texts[0]).toContain('Lima')
      expect(texts[2]).toContain('Oslo')
      expect(texts[3]).toContain('Zoe')
      const lists = [...popover()!.querySelectorAll('[role="list"]')]
      expect(
        lists.map(list => list.querySelectorAll('[role="listitem"]').length),
      ).toEqual([4, 1])
      const title = document.getElementById(
        lists[1]!.getAttribute('aria-labelledby')!,
      )!
      expect(title.textContent).toBe(columnFilteringLabels(tableLabels).filters)
      const above = entries()[3]!.getBoundingClientRect()
      expect(title.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        above.bottom - 1,
      )
    } finally {
      await screen.unmount()
    }
  })

  test('DR45: запись правки ячейки — цель и «было → стало», операции над строкой — подпись вида и цель; «Применить» применяет только её черновик, «Сбросить» снимает только его', async () => {
    const screen = await mountPeople([
      cellDraft('0', 'city', 'Lima'),
      cellDraft('1', 'city', 'Oslo'),
      deletedRow,
    ])
    try {
      const [edit, , removal] = entries().map(
        entry => actionOf(entry, 'show').innerText,
      )
      expect(edit).toMatch(/City/)
      expect(edit).toMatch(/row 1/i)
      expect(edit).toMatch(/Paris\s*→[\s\S]*Lima/)
      expect(edit).not.toContain(cellEditingLabels(tableLabels).cellDraftKind)
      expect(removal).toMatch(/^Deleted row\s+Row 5$/)

      await humanClick(actionOf(entryOf('Oslo'), 'discard'))
      await expect.poll(() => entries().length).toBe(2)
      expect(people.getDrafts().map(draft => draft.target)).toEqual([
        { cell: ['0', 'city'] },
        { row: '4' },
      ])
      expect(batches).toHaveLength(0)

      await humanClick(actionOf(entryOf('Lima'), 'apply'))
      await expect.poll(() => batches.length).toBe(1)
      expect(batches[0]!.cells).toHaveLength(1)
      expect(batches[0]!.cells[0]).toMatchObject({
        rowId: '0',
        columnId: 'city',
        value: 'Lima',
      })
      expect(batches[0]!.deletes ?? []).toHaveLength(0)
      await expect
        .poll(() => people.getDrafts().map(draft => draft.target))
        .toEqual([{ row: '4' }])
    } finally {
      await screen.unmount()
    }
  })

  test('DR46: нажатие мышью и касанием на облачко и Enter на его тексте показывают цель и закрывают пульт; кнопки записи цель не показывают; запись без цели не нажимается', async () => {
    const screen = await mountPeople([
      cellDraft('50', 'city', 'Lima'),
      cellDraft('1', 'city', 'Oslo'),
      cellDraft('2', 'city', 'Rome'),
    ])
    const grid = document.querySelector<HTMLElement>('.data-grid__container')!
    const target = () =>
      [...grid.querySelectorAll<HTMLElement>('[data-column-id="city"]')].find(
        cell => cell.textContent?.includes('Lima'),
      )
    const back = async () => {
      const scroller = [...grid.querySelectorAll<HTMLElement>('*'), grid].find(
        element => element.scrollTop > 0,
      )!
      scroller.scrollTop = 0
      await expect.poll(target).toBeUndefined()
      await openPanel()
      await expect.poll(() => entries().length).toBeGreaterThan(0)
      await settled(popover()!)
    }
    try {
      expect(target()).toBeUndefined()
      // Пустое место облачка под кнопками — тоже область перехода.
      const at = () => {
        const box = bubbleOf(entryOf('Lima')).getBoundingClientRect()
        return { x: box.right - 40, y: box.bottom - 4 }
      }
      const spot = at()
      expect(document.elementFromPoint(spot.x, spot.y)).toBe(
        actionOf(entryOf('Lima'), 'show'),
      )
      await userEvent.click(bubbleOf(entryOf('Lima')), {
        position: {
          x: bubbleOf(entryOf('Lima')).offsetWidth - 40,
          y: bubbleOf(entryOf('Lima')).offsetHeight - 4,
        },
      })
      await expect.poll(popover).toBeNull()
      await expect.poll(target).toBeTruthy()

      // Движки идут без касаний, в WebKit это касание проверяет `touch.test.tsx`.
      if (server.browser === 'chromium') {
        await back()
        await (
          commands as unknown as {
            realTap: (at: { x: number; y: number }) => Promise<void>
          }
        ).realTap(at())
        await expect.poll(popover).toBeNull()
        await expect.poll(target).toBeTruthy()
      }

      await back()
      actionOf(entryOf('Lima'), 'show').focus()
      await userEvent.keyboard('{Enter}')
      await expect.poll(popover).toBeNull()
      await expect.poll(target).toBeTruthy()

      // «Сбросить» и «Применить» не прокручивают к строке.
      await back()
      await humanClick(actionOf(entryOf('Lima'), 'discard'))
      await expect.poll(() => entries().length).toBe(2)
      expect(popover()).not.toBeNull()
      const topRow = () => grid.textContent?.includes('Name 0')
      expect(topRow()).toBe(true)
      people.setDraft(cellDraft('50', 'city', 'Lima'))
      await expect.poll(() => entries().length).toBe(3)
      await humanClick(actionOf(entryOf('Lima'), 'apply'))
      await expect.poll(() => batches.length).toBe(1)
      await expect.poll(popover).toBeNull()
      expect(topRow()).toBe(true)

      // У черновика цель есть всегда; без цели бывает запись журнала отказов — того же вида.
      people.reportFailure({
        label: 'Reload',
        target: { table: true },
        reason: 'Refused',
      })
      const logButton = () =>
        document.querySelector<HTMLElement>(
          '[data-testid="failure-log-button"]',
        )
      await expect.poll(logButton).not.toBeNull()
      await humanClick(logButton()!)
      const failure = () =>
        document.querySelector<HTMLElement>(
          '[data-testid="failure-log"] [data-popup-entry]',
        )
      await expect.poll(failure).not.toBeNull()
      expect(failure()!.querySelector('[data-action="show"]')).toBeNull()
    } finally {
      await screen.unmount()
    }
  })

  test('DR47: пульт — список записей и список раздела с заголовком; axe с color-contrast в обеих темах; в forced-colors облачко, точка и наведение видны', async () => {
    const screen = await mountPeople([
      cellDraft('0', 'city', 'Lima'),
      newRow,
      deletedRow,
      draftOn('name', 'Name'),
    ])
    const forced = (active: boolean) =>
      (
        commands as unknown as {
          forcedColors: (active: boolean) => Promise<void>
        }
      ).forcedColors(active)
    try {
      const lists = [...popover()!.querySelectorAll('[role="list"]')]
      expect(lists).toHaveLength(2)
      expect(lists[0]!.getAttribute('aria-label')).toBe(
        unsavedChangesLabels(tableLabels).unsavedChanges,
      )
      expect(lists[1]!.getAttribute('aria-labelledby')).toBeTruthy()
      for (const entry of entries())
        expect(entry.getAttribute('role')).toBe('listitem')

      await inBothThemes(async () => {
        const result = await axe.run(popover()!, {
          ...AXE_OPTIONS,
          rules: {
            ...AXE_OPTIONS.rules,
            'color-contrast': { enabled: contrastChecks },
          },
        })
        expect(result.violations.map(violation => violation.id)).toEqual([])
      })

      await forced(true)
      const bubble = bubbleOf(entries()[0]!)
      const outline = () => {
        const style = getComputedStyle(bubble)
        return [style.outlineStyle, style.outlineWidth, style.outlineColor]
      }
      await pointTo(button()!)
      const calm = outline()
      expect(calm[0]).not.toBe('none')
      expect(parseFloat(calm[1]!)).toBeGreaterThan(0)
      const probe = document.createElement('div')
      probe.style.background = 'Canvas'
      document.body.append(probe)
      const canvas = getComputedStyle(probe).backgroundColor
      probe.remove()
      expect(getComputedStyle(dotOf(bubble)).backgroundColor).not.toBe(canvas)
      await pointTo(bubble)
      await expect.poll(outline).not.toEqual(calm)
    } finally {
      await forced(false)
      await screen.unmount()
    }
  })
})
