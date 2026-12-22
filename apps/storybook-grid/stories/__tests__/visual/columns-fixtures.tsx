import { useCreateTable, DataGrid, type ColorMode } from '@quarelle/core'
import { columnSizing } from '@quarelle/plugins'
import type { StoryProps } from '../../DataGridStory.types'
import { composed } from '../stories'

const rows = [{ id: '1', name: 'Ada' }]
const columns = [
  { accessorKey: 'id', header: 'ID', size: 120, enableResizing: false },
  {
    accessorKey: 'name',
    header: () => <strong>Name</strong>,
    size: 200,
    minSize: 80,
    maxSize: 320,
  },
]

/** Соседние заголовки с фиксированной шириной и собственной подписью. */
export function ResizeHeadersGrid({
  colorMode = 'light',
}: {
  colorMode?: ColorMode
}) {
  const table = useCreateTable({
    columns,
    data: rows,
    plugins: [columnSizing()],
  })
  return (
    <div style={{ width: 480 }}>
      <DataGrid table={table} height={180} colorMode={colorMode} />
    </div>
  )
}

type Args = Partial<StoryProps>

const GRID = {
  containerHeight: '400',
  height: '300',
  maxHeight: '300',
} satisfies Args

/** Протяжка ширины без переноса: тело с отрисованными ячейками (ADR 0013, CR8). */
export const ColumnResizingGrid = (args: Args) => (
  <composed.ColumnResizingPlayground
    {...GRID}
    enableColumnSizing
    enableColumnDragging={false}
    dataCount={30}
    {...args}
  />
)

/** Перенос без протяжки: прокрутка по обеим осям для автопрокрутки (ADR 0006, D26–D28). */
export const ColumnDraggingGrid = (args: Args) => (
  <composed.ColumnDraggingPlayground
    {...GRID}
    enableColumnDragging
    enableColumnSizing={false}
    dataCount={60}
    {...args}
  />
)

/** Перенос под вложенной шапкой с ручкой строк (ADR 0052). */
export const HeaderGroupsDraggingGrid = (args: Args) => (
  <composed.ColumnDraggingPlayground
    {...GRID}
    headerNesting="nested"
    enableColumnDragging
    enableColumnSizing={false}
    enableRowDragging
    dataCount={40}
    {...args}
  />
)
