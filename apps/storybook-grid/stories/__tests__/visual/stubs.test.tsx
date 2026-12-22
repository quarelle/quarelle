import { contrastChecks } from '../../../../../examples/storybook/shared/__tests__/contrastChecks'
import axe from 'axe-core'
import { describe, expect, test } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'

import { useState } from 'react'

import {
  definePlugin,
  type StubsOverride,
  type LabelDictionary,
  useCreateTable,
  DataGrid,
  type GridIcons,
} from '@quarelle/core'
import { ILLUSTRATION_SIZE } from '../../../../../libs/grid/engine/src/stubs'
import {
  columnFiltering,
  columnVisibility,
  dataExport,
  pagination,
  quickSearch,
} from '@quarelle/plugins'
import { EmptyStateIllustration } from '../../../../../libs/ui/icons/src/EmptyStateIllustration'
import { DATA_GRID_THEME_CLASS } from '../../../../../libs/grid/rendering/src/theme/types'
import { LoadErrorBlock } from '../../../../../libs/grid/rendering/src/controls/LoadMoreError/LoadMoreError'
import { LoadErrorState, Stub } from '@quarelle/ui'
import { humanClick } from '../helpers'
import { AXE_OPTIONS } from '../../../../../examples/storybook/shared/__tests__/visual/a11y-helpers'
import { tableLabels } from '../labels'
import { columnVisibilityLabels } from '../../../../../libs/plugins/features/column-visibility/src/labels'

// Заглушки пустой таблицы (ADR 0123, ES4–ES15): реестр причин, тексты из `localization`,
// иллюстрация из `icons`, проп `stubs`, тулбар без колонок. ES1–ES3 — модульные `stubs`.

interface Row {
  id: string
  name: string
  city: string
}

const ROWS: Row[] = [
  { id: '1', name: 'Alice', city: 'Rome' },
  { id: '2', name: 'Bob', city: 'Oslo' },
]
const NO_ROWS: Row[] = []
const COLUMNS = [
  { id: 'name', accessorKey: 'name', header: 'Name' },
  { id: 'city', accessorKey: 'city', header: 'City' },
]
const NO_COLUMNS: typeof COLUMNS = []
const ALL_HIDDEN = { name: false, city: false }

/** Своя причина автора плагина — главнее встроенных. */
const offline = definePlugin<{ enabled?: boolean }>()({
  id: 'offline',
  stubs: [
    {
      id: 'offline',
      priority: 5,
      placement: 'grid',
      when: () => true,
      title: () => 'You are offline',
      media: 'emptyState',
      testId: 'offline-stub',
    },
  ],
})

interface HostProps {
  data?: Row[]
  columns?: unknown[]
  loadError?: unknown
  columnVisibility?: Record<string, boolean>
  initialColumnFilters?: unknown[]
  withOffline?: boolean
  stubs?: StubsOverride
  localization?: LabelDictionary
  icons?: Partial<GridIcons>
  colorMode?: 'light' | 'dark'
  gridHeight?: number
}

const Host = ({
  data = ROWS,
  columns = COLUMNS,
  loadError,
  columnVisibility: visibility,
  initialColumnFilters,
  withOffline,
  gridHeight = 380,
  ...props
}: HostProps) => {
  // Набор плагинов — договор на время жизни таблицы: стенд его не меняет.
  const [plugins] = useState(() => [
    quickSearch(),
    columnFiltering({ initialColumnFilters: initialColumnFilters as never }),
    columnVisibility(),
    dataExport(),
    pagination(),
    ...(withOffline ? [offline()] : []),
  ])
  const table = useCreateTable({
    columns: columns as never,
    data,
    getRowId: (row: Row) => row.id,
    plugins: plugins as never,
    loadError,
    onRetry: () => {},
    ...(visibility && {
      state: { columnVisibility: visibility },
      handlers: { onColumnVisibilityChange: () => {} },
    }),
  } as never)
  return (
    <div
      style={{
        height: gridHeight + 40,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <DataGrid table={table as never} height={gridHeight} {...props} />
    </div>
  )
}

/** Видимость колонок у приложения: «Show all» меняет его состояние. */
const OwnVisibility = () => {
  const [visibility, setVisibility] =
    useState<Record<string, boolean>>(ALL_HIDDEN)
  const [plugins] = useState(() => [columnVisibility(), quickSearch()])
  const table = useCreateTable({
    columns: COLUMNS as never,
    data: ROWS,
    getRowId: (row: Row) => row.id,
    plugins: plugins as never,
    state: { columnVisibility: visibility },
    handlers: {
      onColumnVisibilityChange: (updater: unknown) =>
        setVisibility(old =>
          typeof updater === 'function' ? updater(old) : updater,
        ),
    },
  } as never)
  return (
    <div style={{ height: 420, display: 'flex', flexDirection: 'column' }}>
      <button
        type="button"
        data-testid="hide-all"
        onClick={() => setVisibility(ALL_HIDDEN)}
      >
        hide
      </button>
      <DataGrid table={table as never} height={380} />
    </div>
  )
}

const q = (selector: string) => document.querySelector<HTMLElement>(selector)
const byTestId = (id: string) => q(`[data-testid="${id}"]`)
const bodyRows = () => document.querySelectorAll('.data-grid__body-row')
const liveText = () =>
  [...document.querySelectorAll<HTMLElement>('[role="status"]')]
    .map(node => node.textContent)
    .join(' ')

const STUBS = {
  noData: { props: { data: NO_ROWS }, testId: 'no-data-stub' },
  noColumns: {
    props: { columns: NO_COLUMNS },
    testId: 'no-columns-stub',
  },
  columnsHidden: {
    props: { columnVisibility: ALL_HIDDEN },
    testId: 'columns-hidden-stub',
  },
  filtered: {
    props: {
      initialColumnFilters: [
        { id: 'name', value: { operator: 'contains', value: 'zzz' } },
      ],
    },
    testId: 'filter-stub',
  },
  loadError: {
    props: { data: NO_ROWS, loadError: new Error('Server responded 503') },
    testId: 'load-error-stub',
  },
} satisfies Record<string, { props: HostProps; testId: string }>

describe('Заглушки пустой таблицы (ADR 0123)', () => {
  test('ES4: заголовки, описания и подписи действий заглушек — из localization', async () => {
    const localization: LabelDictionary = {
      noData: 'Пусто',
      noColumnsTitle: 'Колонок нет',
      'columnVisibility.columnsHiddenTitle': 'Всё скрыто',
      'columnVisibility.showAllColumns': 'Показать',
      'filtering.noRowsMatchFilters': 'Ничего',
      'filtering.resetFilters': 'Сбросить',
      loadFailedTitle: 'Не загрузилось',
      loadRetry: 'Ещё раз',
    }
    const expected: Record<keyof typeof STUBS, string[]> = {
      noData: ['Пусто'],
      noColumns: ['Колонок нет'],
      columnsHidden: ['Всё скрыто', 'Показать'],
      filtered: ['Ничего', 'Сбросить'],
      loadError: ['Не загрузилось', 'Server responded 503', 'Ещё раз'],
    }
    for (const [id, { props, testId }] of Object.entries(STUBS)) {
      // eslint-disable-next-line no-await-in-loop
      const screen = await render(
        <Host {...props} localization={localization} />,
      )
      // eslint-disable-next-line no-await-in-loop
      await expect.poll(() => byTestId(testId)).not.toBeNull()
      for (const text of expected[id as keyof typeof STUBS]) {
        expect(byTestId(testId)!.textContent, id).toContain(text)
      }
      // eslint-disable-next-line no-await-in-loop
      await screen.unmount()
    }
  })

  test('ES5: после загрузки без видимых колонок данных — заглушка с иллюстрацией и noColumnsTitle вместо таблицы; тулбар и нижняя панель остаются; строк без ячеек нет', async () => {
    await render(<Host columns={NO_COLUMNS} />)
    await expect.poll(() => byTestId('no-columns-stub')).not.toBeNull()
    const stub = byTestId('no-columns-stub')!
    expect(stub.textContent).toContain(tableLabels.noColumnsTitle)
    expect(stub.querySelector('svg')).not.toBeNull()
    expect(bodyRows()).toHaveLength(0)
    expect(q('.data-grid__head')).toBeNull()
    expect(byTestId('data-grid-toolbar')).not.toBeNull()
    expect(byTestId('pagination')).not.toBeNull()
  })

  test('ES6: колонки есть, все скрыты состоянием приложения — заглушка columnsHiddenTitle с «Show all», кнопка возвращает видимость', async () => {
    await render(<OwnVisibility />)
    await expect.poll(() => byTestId('columns-hidden-stub')).not.toBeNull()
    const stub = byTestId('columns-hidden-stub')!
    expect(stub.textContent).toContain(
      columnVisibilityLabels(tableLabels).columnsHiddenTitle,
    )
    expect(byTestId('no-columns-stub')).toBeNull()
    await humanClick(byTestId('columns-hidden-show-all')!)
    await expect.poll(() => bodyRows().length).toBe(2)
    expect(byTestId('columns-hidden-stub')).toBeNull()
  })

  test('ES7: строк нет — заглушка библиотеки по умолчанию: иллюстрация и noData', async () => {
    await render(<Host data={NO_ROWS} />)
    await expect.poll(() => byTestId('no-data-stub')).not.toBeNull()
    const stub = byTestId('no-data-stub')!
    expect(stub.textContent).toContain(tableLabels.noData)
    expect(stub.querySelector('svg')).not.toBeNull()
  })

  test('ES8: stubs по id — узел или функция от { action }; меняет вид заглушки, а не выбор причины', async () => {
    const node = await render(
      <Host
        data={NO_ROWS}
        stubs={{ noData: <span data-testid="own-empty">Nothing yet</span> }}
      />,
    )
    await expect.poll(() => byTestId('own-empty')).not.toBeNull()
    expect(byTestId('no-data-stub')!.textContent).toBe('Nothing yet')
    await node.unmount()

    // Своя noData не меняет выбор: без колонок — noColumns по умолчанию.
    const choice = await render(
      <Host
        data={NO_ROWS}
        columns={NO_COLUMNS}
        stubs={{ noData: <span data-testid="own-empty">Nothing yet</span> }}
      />,
    )
    await expect.poll(() => byTestId('no-columns-stub')).not.toBeNull()
    expect(byTestId('own-empty')).toBeNull()
    await choice.unmount()

    await render(
      <Host
        columnVisibility={ALL_HIDDEN}
        stubs={{
          columnsHidden: ({ action }) => (
            <button type="button" data-testid="own-show" onClick={action}>
              Bring them back
            </button>
          ),
        }}
      />,
    )
    await expect.poll(() => byTestId('own-show')).not.toBeNull()
    expect(typeof byTestId('own-show')!.onclick).toBe('function')
  })

  test('ES9: иллюстрации пустого состояния и ошибки учитывают тему и подмену через icons', async () => {
    for (const { props, testId } of Object.values(STUBS)) {
      const standard = await render(<Host {...props} />)
      await expect.poll(() => byTestId(testId)).not.toBeNull()
      const markup = byTestId(testId)!.querySelector('svg')!.innerHTML
      expect(markup, testId).toContain('var(--qrl-comp-control-color)')
      expect(markup, testId).toContain('var(--qrl-comp-bg)')
      expect(markup.includes('qrl-load-error-'), testId).toBe(
        testId === 'load-error-stub',
      )
      await standard.unmount()

      const own = await render(
        <Host
          {...props}
          icons={{ emptyState: () => <svg data-testid="own-illustration" /> }}
        />,
      )
      await expect.poll(() => byTestId(testId)).not.toBeNull()
      expect(
        byTestId(testId)!.contains(byTestId('own-illustration')),
        testId,
      ).toBe(true)
      await own.unmount()
    }
  })

  test('ES18: отдельная иллюстрация ошибки имеет приоритет над общей', async () => {
    const view = await render(
      <Host
        {...STUBS.loadError.props}
        icons={{
          emptyState: () => <svg data-testid="custom-empty" />,
          loadErrorState: () => <svg data-testid="custom-error" />,
        }}
      />,
    )
    await expect.poll(() => byTestId('custom-error')).not.toBeNull()
    expect(byTestId('custom-empty')).toBeNull()
    await view.unmount()
  })

  test('ES20: Long headings and retry labels wrap and stay reachable in a short container', async () => {
    let attempts = 0
    const example = (size: 'default' | 'compact') => (
      <div className={DATA_GRID_THEME_CLASS}>
        <LoadErrorState
          data-testid="translated-error"
          size={size}
          style={{ width: 200, height: 124 }}
          title="Could not load documents from the shared project folder"
          description="The server did not respond in time. Check your internet connection and try loading the documents again."
          retryLabel="Try loading the documents again"
          onRetry={() => {
            attempts++
          }}
        />
      </div>
    )
    const view = await render(example('default'))
    for (const size of ['default', 'compact'] as const) {
      if (size === 'compact') await view.rerender(example(size))
      const root = byTestId('translated-error')!
      await expect.poll(() => root.hasAttribute('data-media-hidden')).toBe(true)
      const title = root.querySelector<HTMLElement>('[data-stub-title]')!
      const button = root.querySelector('button')!
      expect(title.clientHeight).toBeGreaterThan(
        parseFloat(getComputedStyle(title).lineHeight),
      )
      expect(button.clientHeight).toBeGreaterThan(32)
      expect(root.scrollHeight).toBeGreaterThan(root.clientHeight)
      for (const part of [root, title, button]) {
        expect(part.scrollWidth).toBeLessThanOrEqual(part.clientWidth + 1)
      }
      button.focus()
      await expect
        .poll(() => button.getBoundingClientRect().bottom)
        .toBeLessThanOrEqual(root.getBoundingClientRect().bottom + 1)
      await humanClick(button)
    }
    expect(attempts).toBe(2)
  })

  test('ES21: only clipped descriptions receive Tab before retry and reveal the full text', async () => {
    const long =
      'The server did not respond in time. Check your internet connection and try loading the documents again.'
    const example = (description: string) => (
      <div className={DATA_GRID_THEME_CLASS}>
        <button data-testid="before-stub">Before</button>
        <LoadErrorBlock
          title="Could not load documents"
          reason={description}
          retryLabel="Retry"
          onRetry={() => {}}
        />
      </div>
    )
    const view = await render(example(long))
    const root = view.container.querySelector<HTMLElement>('[data-stub]')!
    const reason = root.querySelector<HTMLElement>('[data-stub-description]')!
    const tooltip = () => document.querySelector('[data-tooltip-popup]')
    const tab = () => userEvent.keyboard('{Tab}')
    root.style.width = '210px'
    await expect.poll(() => reason.tabIndex).toBe(0)
    byTestId('before-stub')!.focus()
    await tab()
    expect(document.activeElement).toBe(reason)
    expect(getComputedStyle(reason).textDecorationLine).toContain('underline')
    await expect.poll(() => tooltip()?.textContent).toBe(long)
    await userEvent.keyboard('{Escape}')
    await expect.poll(tooltip).toBeNull()
    expect(document.activeElement).toBe(reason)
    await tab()
    expect(document.activeElement).toBe(root.querySelector('button'))
    root.style.width = '520px'
    await expect.poll(() => reason.tabIndex).toBe(-1)
    root.style.width = '210px'
    await expect.poll(() => reason.tabIndex).toBe(0)
    reason.focus()
    await view.rerender(example('Timeout'))
    await expect.poll(() => reason.tabIndex).toBe(-1)
    expect(document.activeElement).toBe(reason)
    await tab()
    expect(document.activeElement).toBe(root.querySelector('button'))
    byTestId('before-stub')!.focus()
    await tab()
    expect(document.activeElement).toBe(root.querySelector('button'))
  })

  test('ES22: text and retry move together only when the illustration changes visibility', async () => {
    const view = await render(
      <div className={DATA_GRID_THEME_CLASS}>
        <LoadErrorState
          title="Could not load"
          description="Try again later."
          retryLabel="Retry"
          onRetry={() => {}}
          style={{ width: 320, height: 360 }}
        />
      </div>,
    )
    const root = view.container.querySelector<HTMLElement>('[data-stub]')!
    const media = root.firstElementChild as HTMLElement
    const title = root.querySelector<HTMLElement>('[data-stub-title]')!
    const content = title.parentElement!
    const button = root.querySelector('button')!
    const top = () => title.getBoundingClientRect().top
    const gap = () => button.getBoundingClientRect().top - top()
    const initialGap = gap()
    expect(media.hidden).toBe(false)
    expect(content.getAnimations()).toHaveLength(0)
    root.style.setProperty('--qrl-comp-motion-duration', '5s')
    button.focus()
    root.style.height = '320px'
    await expect.poll(() => media.hidden).toBe(true)
    expect(root.scrollHeight).toBe(root.clientHeight)
    const move = content.getAnimations()[0]!
    move.pause()
    move.currentTime = 0
    const start = top()
    move.currentTime = 1800
    const middle = top()
    expect(middle).toBeLessThan(start)
    expect(gap()).toBeCloseTo(initialGap)
    root.style.height = '319px'
    await new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    )
    expect(content.getAnimations()).toEqual([move])
    root.style.height = '321px'
    await expect.poll(() => media.hidden).toBe(false)
    const reverse = content.getAnimations()[0]!
    reverse.pause()
    reverse.currentTime = 0
    expect(Math.abs(top() - middle)).toBeLessThan(1)
    reverse.finish()
    expect(top()).toBeGreaterThan(middle)
    expect(gap()).toBeCloseTo(initialGap)
    expect(document.activeElement).toBe(button)
    root.style.height = '96px'
    await expect.poll(() => media.hidden).toBe(true)
    expect(content.getAnimations()).toHaveLength(0)
    expect(root.scrollHeight).toBeGreaterThan(root.clientHeight)
  })

  test('ES17: размер контейнера и смена размера Stub скрывают только рисунок', async () => {
    const frame = (size: 'default' | 'compact') => (
      <div className={DATA_GRID_THEME_CLASS}>
        <Stub
          data-testid="adaptive"
          size={size}
          title="No documents"
          description="Server timeout"
          media={<EmptyStateIllustration width={160} height={160} />}
          action={<button>Retry</button>}
        />
      </div>
    )
    const view = await render(frame('default'))
    const root = byTestId('adaptive')!
    const media = root.firstElementChild as HTMLElement
    expect(media.querySelector('svg')!.getAttribute('fill')).toBe('none')
    root.style.width = '150px'
    await expect.poll(() => media.hidden).toBe(true)
    await view.rerender(frame('compact'))
    await expect.poll(() => media.hidden).toBe(false)
    await view.rerender(frame('default'))
    await expect.poll(() => media.hidden).toBe(true)
    root.style.width = '290px'
    await expect.poll(() => media.hidden).toBe(false)
    root.style.height = '82px'
    await expect.poll(() => media.hidden).toBe(true)
    expect(root.textContent).toContain('Server timeout')
    const retry = root.querySelector('button')!
    retry.focus()
    expect(document.activeElement).toBe(retry)
    await expect
      .poll(() => retry.getBoundingClientRect().bottom)
      .toBeLessThanOrEqual(root.getBoundingClientRect().bottom + 1)
    root.style.height = '380px'
    await expect.poll(() => media.hidden).toBe(false)
    expect(document.activeElement).toBe(retry)
    await view.unmount()
  })

  test('ES10: без видимых колонок поиск и «Экспорт» выключены, «Фильтры» доступны при активных фильтрах, «Колонки» — если колонки есть, иначе выключена', async () => {
    const disabled = (id: string) =>
      byTestId(id)!.getAttribute('aria-disabled') === 'true' ||
      (byTestId(id) as HTMLButtonElement).disabled

    const hidden = await render(
      <Host
        columnVisibility={ALL_HIDDEN}
        initialColumnFilters={[
          { id: 'name', value: { operator: 'contains', value: 'a' } },
        ]}
      />,
    )
    await expect.poll(() => byTestId('columns-hidden-stub')).not.toBeNull()
    await expect.poll(() => byTestId('quick-search')).not.toBeNull()
    expect(disabled('quick-search')).toBe(true)
    expect(disabled('export-button')).toBe(true)
    expect(disabled('view-settings-button')).toBe(false)
    await hidden.unmount()

    await render(<Host columns={NO_COLUMNS} />)
    await expect.poll(() => byTestId('no-columns-stub')).not.toBeNull()
    await expect.poll(() => byTestId('quick-search')).not.toBeNull()
    expect(disabled('quick-search')).toBe(true)
    expect(disabled('export-button')).toBe(true)
    expect(disabled('view-settings-button')).toBe(true)
  })

  test('ES11: примитив Stub из /ui на токенах кита — встроенные заглушки рисуются им', async () => {
    await render(
      <>
        <div className="data-grid-theme">
          <Stub
            data-testid="kit-stub"
            media={<svg width={24} height={24} />}
            title="Title"
            description="Details"
            action={<button type="button">Act</button>}
          />
        </div>
        <Host data={NO_ROWS} />
      </>,
    )
    await expect.poll(() => byTestId('no-data-stub')).not.toBeNull()
    const kit = byTestId('kit-stub')!
    expect(kit.textContent).toBe('TitleDetailsAct')
    // Встроенная — тот же примитив: корень с меткой примитива.
    expect(kit.hasAttribute('data-stub')).toBe(true)
    expect(byTestId('no-data-stub')!.hasAttribute('data-stub')).toBe(true)
    const probe = document.createElement('span')
    probe.style.width = 'calc(var(--qrl-ref-space-1) * 2)'
    probe.style.position = 'absolute'
    kit.append(probe)
    expect(getComputedStyle(kit).rowGap).toBe(
      `${probe.getBoundingClientRect().width}px`,
    )
    probe.remove()
  })

  test('ES12: появление заглушки объявляется скринридеру её заголовком', async () => {
    await render(<OwnVisibility />)
    await expect.poll(() => byTestId('columns-hidden-stub')).not.toBeNull()
    await humanClick(byTestId('columns-hidden-show-all')!)
    await expect.poll(() => bodyRows().length).toBe(2)
    await humanClick(byTestId('hide-all')!)
    await expect
      .poll(liveText)
      .toContain(columnVisibilityLabels(tableLabels).columnsHiddenTitle)
  })

  test('ES13: axe с color-contrast у каждой встроенной заглушки в светлой и тёмной темах', async () => {
    for (const colorMode of ['light', 'dark'] as const) {
      for (const [id, { props, testId }] of Object.entries(STUBS)) {
        // eslint-disable-next-line no-await-in-loop
        const screen = await render(<Host {...props} colorMode={colorMode} />)
        // eslint-disable-next-line no-await-in-loop
        await expect.poll(() => byTestId(testId)).not.toBeNull()
        // eslint-disable-next-line no-await-in-loop
        const { violations } = await axe.run(
          q('.data-grid-theme') ?? document.body,
          {
            ...AXE_OPTIONS,
            rules: {
              ...AXE_OPTIONS.rules,
              'color-contrast': { enabled: contrastChecks },
            },
          },
        )
        expect(violations, `${id} ${colorMode}`).toEqual([])
        // eslint-disable-next-line no-await-in-loop
        await screen.unmount()
      }
    }
  })

  test('ES14: definePlugin({ stubs }) добавляет запись в реестр; её id переопределяется в stubs грида', async () => {
    const standard = await render(<Host withOffline />)
    await expect.poll(() => byTestId('offline-stub')).not.toBeNull()
    expect(byTestId('offline-stub')!.textContent).toContain('You are offline')
    expect(bodyRows()).toHaveLength(0)
    await standard.unmount()

    await render(
      <Host
        withOffline
        stubs={{ offline: <span data-testid="own-offline">Reconnecting</span> }}
      />,
    )
    await expect.poll(() => byTestId('own-offline')).not.toBeNull()
  })

  test('ES15: иллюстрация целиком или никак — в низком гриде скрыта и заголовок виден, место выросло — в полный размер; вместо таблицы и под шапкой', async () => {
    const resizeErrors: string[] = []
    const onError = (event: ErrorEvent) => {
      if (event.message.includes('ResizeObserver loop'))
        resizeErrors.push(event.message)
    }
    window.addEventListener('error', onError)
    try {
      for (const { props, testId } of [STUBS.noData, STUBS.filtered]) {
        const stub = () => byTestId(testId)!
        const media = () => stub().firstElementChild as HTMLElement
        const view = await render(<Host {...props} gridHeight={180} />)
        await expect.poll(() => byTestId(testId)).not.toBeNull()
        await expect.poll(() => media().hidden, { message: testId }).toBe(true)
        const box = stub().getBoundingClientRect()
        const title = stub().querySelector('p')!.getBoundingClientRect()
        expect(title.top, testId).toBeGreaterThanOrEqual(box.top)
        expect(title.bottom, testId).toBeLessThanOrEqual(box.bottom)

        await view.rerender(<Host {...props} gridHeight={600} />)
        await expect.poll(() => media().hidden, { message: testId }).toBe(false)
        expect(
          media().querySelector('svg')!.getBoundingClientRect().height,
          testId,
        ).toBe(ILLUSTRATION_SIZE)
        const shown = stub().getBoundingClientRect()
        expect(
          media().getBoundingClientRect().top,
          testId,
        ).toBeGreaterThanOrEqual(shown.top)

        await view.rerender(<Host {...props} gridHeight={180} />)
        await expect.poll(() => media().hidden, { message: testId }).toBe(true)
        await new Promise(requestAnimationFrame)
        await view.unmount()
      }
      expect(resizeErrors).toEqual([])
    } finally {
      window.removeEventListener('error', onError)
    }
  })

  test('ES16: Stub size="compact" — отступы и кегль поповера, иллюстрация стороной --qrl-comp-stub-media-size-compact; в рамке по содержимому и под масштабом поповера иллюстрация не прячется', async () => {
    // Дробная высота строк: целые округления частей превышали бы рамку по содержимому.
    const Frame = ({ size }: { size: 'default' | 'compact' }) => (
      <div
        className={DATA_GRID_THEME_CLASS}
        style={{
          width: 280,
          transform: 'scale(0.9)',
          lineHeight: '19.7px',
          fontWeight: 700,
        }}
      >
        <style>{'[data-testid^="es16"] * { line-height: 19.7px; }'}</style>
        <Stub
          size={size}
          media={<EmptyStateIllustration />}
          title="No failures"
          description="Nothing here"
          data-testid={`es16-${size}`}
        />
      </div>
    )
    const view = await render(
      <>
        <Frame size="default" />
        <Frame size="compact" />
      </>,
    )
    try {
      const stub = (size: string) => byTestId(`es16-${size}`)!
      await expect.poll(() => byTestId('es16-compact')).not.toBeNull()
      const compact = stub('compact')
      const media = compact.firstElementChild as HTMLElement
      const gradient = (element: HTMLElement) =>
        element.querySelector('linearGradient')!.id
      expect(gradient(compact)).not.toBe(gradient(stub('default')))
      // Несколько кадров ResizeObserver: иллюстрация так и не прячется.
      for (let frame = 0; frame < 5; frame++)
        await new Promise(requestAnimationFrame)
      expect(media.hidden).toBe(false)
      expect(compact.getAttribute('data-media-hidden')).toBeNull()

      const probe = document.createElement('span')
      probe.style.width = 'var(--qrl-comp-stub-media-size-compact)'
      probe.style.display = 'block'
      compact.parentElement!.append(probe)
      const token = parseFloat(getComputedStyle(probe).width)
      probe.remove()
      expect(token).toBeGreaterThan(0)
      expect(
        parseFloat(getComputedStyle(media.querySelector('svg')!).height),
      ).toBe(token)

      for (const root of [stub('default'), compact]) {
        const [title, description] = root.querySelectorAll('p')
        const heading = getComputedStyle(title!)
        const detail = getComputedStyle(description!)
        expect(heading.fontWeight).toBe('500')
        expect(detail.fontWeight).toBe('400')
        const ratio = root === compact ? 12 / 13 : 13 / 14
        expect(parseFloat(detail.fontSize)).toBeCloseTo(
          parseFloat(heading.fontSize) * ratio,
          2,
        )
      }

      const own = getComputedStyle(compact)
      const base = getComputedStyle(stub('default'))
      expect(parseFloat(own.paddingTop)).toBeLessThan(
        parseFloat(base.paddingTop),
      )
      expect(parseFloat(own.fontSize)).toBeLessThan(parseFloat(base.fontSize))
      const popupFont = document.createElement('span')
      popupFont.style.fontSize = 'var(--qrl-comp-popup-font-size)'
      compact.parentElement!.append(popupFont)
      expect(own.fontSize).toBe(getComputedStyle(popupFont).fontSize)
      popupFont.remove()
    } finally {
      await view.unmount()
    }
  })
})

test('ES19: compact Stub and load-more errors share title, description and two-line clipping', async () => {
  const title = 'Could not load options'
  const description = 'The connection was interrupted. '.repeat(12)
  const view = await render(
    <div
      className={DATA_GRID_THEME_CLASS}
      style={{ width: 240, fontSize: 'var(--qrl-comp-popup-font-size)' }}
    >
      <Stub
        size="compact"
        title={title}
        description={description}
        data-testid="es19-stub"
      />
      <div data-testid="es19-error">
        <LoadErrorBlock
          title={title}
          reason={description}
          retryLabel="Retry"
          onRetry={() => {}}
        />
      </div>
    </div>,
  )
  try {
    const error = byTestId('es19-error')!
    const sample = (root: HTMLElement) => {
      const parts = root.querySelectorAll('p')
      expect(parts).toHaveLength(2)
      expect(parts[0]!.textContent).toBe(title)
      expect(parts[1]!.textContent).toBe(description)
      expect(parts[1]!.scrollHeight).toBeGreaterThan(parts[1]!.clientHeight)
      expect(getComputedStyle(parts[1]!).webkitLineClamp).toBe('2')
      return Array.from(parts, part => {
        const { fontSize, fontWeight } = getComputedStyle(part)
        return [fontSize, fontWeight]
      })
    }
    const block = error.querySelector<HTMLElement>(
      '[data-stub][data-size="compact"]',
    )!
    expect(block).not.toBeNull()
    expect(block.querySelectorAll('svg')).toHaveLength(1)
    expect(block.querySelector('button svg')).not.toBeNull()
    expect(sample(block)).toEqual(sample(byTestId('es19-stub')!))
    expect(error.querySelector('button')!.textContent).toContain('Retry')
  } finally {
    await view.unmount()
  }
})
