import { createContext, memo, useContext } from 'react'
import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { Funnel } from 'lucide-react'
import {
  DataGrid,
  definePlugin,
  type ToolbarComponentProps,
  useCreateTable,
  useVisibleViewSettingsSections,
} from '@quarelle/core'
import {
  columnVisibility,
  pagination,
  quickSearch,
  useColumnVisibilityController,
  usePaginationController,
  useQuickSearchController,
} from '@quarelle/plugins'

const columns = [{ accessorKey: 'name', header: 'Name' }]
const data = ['Ada', 'Annie', 'Grace'].map(name => ({ id: name, name }))

it('Custom sections follow their declared slice on the same table', async () => {
  const sections = definePlugin<{ enabled?: boolean }>()({
    id: 'customSections',
    diagnose: () => undefined,
    viewSettingsSections: ['always', 'hidden'].map((id, index) => ({
      id,
      order: 2 - index,
      plugin: 'customSections',
      icon: { key: 'filterActive' as const, fallback: Funnel },
      slices: ['columnVisibility'],
      active: () => true,
      visible: (table: unknown) =>
        id === 'always' ||
        !(table as ToolbarComponentProps['table'])
          .getColumn('name')!
          .getIsVisible(),
      label: () => id,
      value: () => id,
    })),
  })
  const Panel = memo(function Panel({ table }: ToolbarComponentProps) {
    const visible = useVisibleViewSettingsSections(table)
      .filter(section => section.plugin === 'customSections')
      .map(section => section.id)
    return <output data-testid="sections">{visible.join(',')}</output>
  })
  function Host() {
    const table = useCreateTable({
      columns,
      data,
      plugins: [columnVisibility(), sections()],
    })
    return (
      <>
        <DataGrid table={table} height={180} toolbar={Panel} />
        <button onClick={() => table.setColumnVisibility({ name: false })}>
          Hide
        </button>
        <button onClick={() => table.setColumnVisibility({})}>Show</button>
      </>
    )
  }
  const screen = await render(<Host />)
  const output = screen.getByTestId('sections')
  await expect.element(output).toHaveTextContent(/^always$/)
  await screen.getByRole('button', { name: 'Hide', exact: true }).click()
  await expect.element(output).toHaveTextContent(/^hidden,always$/)
  await screen.getByRole('button', { name: 'Show', exact: true }).click()
  await expect.element(output).toHaveTextContent(/^always$/)
})

it('Filtered visibility root toggles only matching leaves and resets', async () => {
  const change = vi.fn()
  const fields = [
    {
      id: 'person',
      header: 'Person',
      columns: [
        { id: 'name', accessorKey: 'name', header: 'Name' },
        { id: 'id', accessorKey: 'id', header: 'Identifier' },
      ],
    },
  ]
  const Query = createContext('')
  function Host({ query }: { query: string }) {
    const table = useCreateTable({
      columns: fields,
      data,
      plugins: [columnVisibility({ onToggleColumnVisibility: change })],
    })
    return (
      <Query.Provider value={query}>
        <DataGrid table={table} height={180} toolbar={Controls} />
      </Query.Provider>
    )
  }
  function Controls({ table }: ToolbarComponentProps) {
    const query = useContext(Query)
    const { root, visibleCount, reset } = useColumnVisibilityController(
      table,
      query,
    )
    return (
      <>
        <output data-testid="visible">
          {visibleCount}:
          {root.children[0]?.children.map(c => c.state).join(',')}
        </output>
        <button onClick={() => root.toggle()}>Toggle</button>
        <button onClick={() => reset()}>Reset</button>
      </>
    )
  }
  const screen = await render(<Host query="Name" />)
  const output = screen.getByTestId('visible')
  await expect.element(output).toHaveTextContent(/^2:checked$/)
  await screen.getByText('Toggle').click()
  expect(change).toHaveBeenCalledExactlyOnceWith(['name'], false)
  await screen.rerender(<Host query="" />)
  await expect.element(output).toHaveTextContent(/^1:unchecked,checked$/)
  await screen.getByText('Reset').click()
  expect(change).toHaveBeenCalledTimes(2)
  expect(change).toHaveBeenLastCalledWith(['name'], true)
  await expect.element(output).toHaveTextContent(/^2:checked,checked$/)
})

function Fixture({
  onPageChange,
  onSearchChange,
  server = false,
}: {
  onPageChange?: () => void | Promise<void>
  onSearchChange?: () => void
  server?: boolean
}) {
  const table = useCreateTable({
    columns,
    data,
    ...(server
      ? { dataMode: { pagination: 'server' as const }, rowCount: 3 }
      : {}),
    plugins: [
      quickSearch({ debounceMs: 80, onSearchChange }),
      pagination({ initialPageSize: 1, onPageChange }),
    ],
  })
  const pager = usePaginationController(table)
  const search = useQuickSearchController(table)
  return (
    <>
      <DataGrid table={table} height={170} />
      <output data-testid="page">{pager.state.pageIndex}</output>
      <output data-testid="query">{search.state.applied}</output>
      <output data-testid="draft">{search.state.draft}</output>
      <output data-testid="status">
        {pager.status.pending
          ? 'waiting'
          : pager.status.failure
            ? 'failed'
            : 'idle'}
      </output>
      <button onClick={() => search.commands.input('Ada')}>Type Ada</button>
      <button onClick={search.commands.apply}>Apply query</button>
      <button onClick={search.commands.clear}>Clear query</button>
      <button onClick={() => table.setGlobalFilter('Grace')}>
        External query
      </button>
      <button onClick={pager.commands.next}>Advance</button>
      <button onClick={() => pager.commands.goTo(99)}>Invalid page</button>
      <button onClick={() => pager.commands.changeSize(2)}>Resize</button>
      <button onClick={() => pager.commands.cancel()}>Cancel request</button>
    </>
  )
}

it('FCTL1: общий черновик применяется сразу, по задержке и очищается; внешний запрос отменяет таймер', async () => {
  const changed = vi.fn()
  const screen = await render(<Fixture onSearchChange={changed} />)
  const click = (name: string) =>
    screen.getByRole('button', { name, exact: true }).click()
  await click('Type Ada')
  await click('Apply query')
  expect(changed).toHaveBeenCalledTimes(1)
  await expect.element(screen.getByTestId('query')).toHaveTextContent('Ada')
  await click('Clear query')
  await expect.element(screen.getByTestId('query')).toBeEmptyDOMElement()
  await click('Type Ada')
  await expect.element(screen.getByTestId('query')).toHaveTextContent('Ada')
  await click('Clear query')
  await click('Type Ada')
  await click('External query')
  await expect.element(screen.getByTestId('draft')).toHaveTextContent('Grace')
  await new Promise(resolve => setTimeout(resolve, 120))
  await expect.element(screen.getByTestId('query')).toHaveTextContent('Grace')
})

it('FCTL2: пагинатор меняет страницу и размер один раз, отбрасывает недопустимый индекс', async () => {
  const changed = vi.fn()
  const screen = await render(<Fixture onPageChange={changed} />)
  await screen.getByText('Advance', { exact: true }).click()
  await expect.element(screen.getByTestId('page')).toHaveTextContent('1')
  expect(changed).toHaveBeenCalledTimes(1)
  await screen.getByText('Invalid page', { exact: true }).click()
  expect(changed).toHaveBeenCalledTimes(1)
  await screen.getByText('Resize', { exact: true }).click()
  await expect.element(screen.getByTestId('page')).toHaveTextContent('0')
  expect(changed).toHaveBeenCalledTimes(2)
})

it('FCTL3: серверный контроллер показывает ожидание, отмену и отказ', async () => {
  let reject!: (error: Error) => void
  const screen = await render(
    <Fixture
      server
      onPageChange={() =>
        new Promise<void>((_, fail) => {
          reject = fail
        })
      }
    />,
  )
  const status = screen.getByTestId('status')
  await screen.getByText('Advance', { exact: true }).click()
  await expect.element(status).toHaveTextContent('waiting')
  await screen.getByText('Cancel request', { exact: true }).click()
  await expect.element(status).toHaveTextContent('idle')
  await screen.getByText('Advance', { exact: true }).click()
  await expect.element(status).toHaveTextContent('waiting')
  reject(new Error('Page unavailable'))
  await expect.element(status).toHaveTextContent('failed')
})

const ProductNext = memo(function ProductNext({
  table,
}: {
  table: Parameters<typeof usePaginationController>[0]
}) {
  const pager = usePaginationController(table)
  return (
    <button disabled={!pager.availability.next} onClick={pager.commands.next}>
      Next of {pager.state.pageCount}
    </button>
  )
})

function FilterPages() {
  const table = useCreateTable({
    columns,
    data,
    plugins: [quickSearch(), pagination({ initialPageSize: 1 })],
  })
  return (
    <>
      <DataGrid table={table} height={170} />
      <ProductNext table={table} />
      <button onClick={() => table.setGlobalFilter('Ada')}>
        Filter to one
      </button>
    </>
  )
}

it('Внешний фильтр обновляет число страниц и доступность отдельного пагинатора на первой странице', async () => {
  const screen = await render(<FilterPages />)
  await expect
    .element(screen.getByRole('button', { name: 'Next of 3' }))
    .toBeEnabled()
  await screen.getByRole('button', { name: 'Filter to one' }).click()
  await expect
    .element(screen.getByRole('button', { name: 'Next of 1' }))
    .toBeDisabled()
})
