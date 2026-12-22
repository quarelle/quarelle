import { render } from 'vitest-browser-react'
import { describe, expect, test, vi } from 'vitest'

import { useCreateTable, DataGrid } from '@quarelle/core'
import { quickSearch, rowSelection } from '@quarelle/plugins'
import { nextFrame, waitForGrid } from './core-helpers'

// Ленивый модуль тулбара (ADR 0046, PB6). Отдельный файл: модуль грузится один раз
// на документ, а каждый файл набора идёт в своём iframe. CSS общий с публичным Toolbar.
// Отслеживаем импорт автоматической сборки, сохраняя настоящую реализацию.

const DATA = [{ id: '1', name: 'Alice' }]
const COLUMNS = [{ id: 'name', accessorKey: 'name', header: 'Name' }]

const Grid = ({ plugins }: { plugins: readonly unknown[] }) => {
  const table = useCreateTable({
    columns: COLUMNS,
    data: DATA,
    plugins: plugins as never,
  })
  return (
    <div style={{ height: 300 }}>
      <DataGrid table={table as never} />
    </div>
  )
}

const toolbarModuleLoaded = vi.hoisted(() => vi.fn())
vi.mock(
  '../../../../../libs/grid/rendering/src/toolbar/Toolbar',
  async importOriginal => {
    toolbarModuleLoaded()
    return importOriginal()
  },
)

describe('Toolbar chunk', () => {
  test('PB6: the toolbar module loads only when the toolbar shows — not without slots and without true', async () => {
    const bare = await render(<Grid plugins={[rowSelection()]} />)
    await waitForGrid()
    await nextFrame()
    await new Promise(resolve => setTimeout(resolve, 100))
    expect(toolbarModuleLoaded).not.toHaveBeenCalled()
    await bare.unmount()

    await render(<Grid plugins={[quickSearch()]} />)
    await waitForGrid()
    await expect.poll(() => toolbarModuleLoaded.mock.calls.length).toBe(1)
    await expect
      .poll(() => document.querySelector('[role="toolbar"]'))
      .not.toBeNull()
  })
})
