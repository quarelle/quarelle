import { expect, test } from 'vitest'
import { render } from 'vitest-browser-react'
import { DataGrid, useCreateTable, type GridIcons } from '@quarelle/core'
import {
  useIconElement,
  useIconOverrides,
  useIcons,
} from '../../../../../libs/grid/rendering/src/icons'
import { UI_ICONS, useUiIcons } from '../../../../../libs/ui/icons/src/uiIcons'
import { heroIcons } from '../../demos/appearanceIcons'

// The demo implements GridIcons exhaustively. Give even visually identical
// roles distinct markers so accidental aliases cannot pass this check.
const keys = Object.keys(heroIcons) as (keyof GridIcons)[]
const icons = Object.fromEntries(
  keys.map(key => [
    key,
    function Marker() {
      return <svg data-override={key} />
    },
  ]),
)
const Fallback = () => <svg data-fallback="" />

function IconSlot({ name }: { name: keyof GridIcons }) {
  const resolved = useIconElement({ key: name, fallback: Fallback })
  const grid = useIcons()
  const ui = useUiIcons()
  const overrides = useIconOverrides()
  const Icon =
    Object.hasOwn(UI_ICONS, name) ||
    name === 'emptyState' ||
    name === 'loadErrorState'
      ? ui[name as keyof typeof ui]
      : grid[name]
  expect(Icon, name).toBe(overrides[name])
  return <span data-slot={name}>{resolved}</span>
}

function Toolbar() {
  return (
    <div>
      {keys.map(name => (
        <IconSlot key={name} name={name} />
      ))}
    </div>
  )
}
const columns = [{ id: 'name', accessorKey: 'name', header: 'Name' }]
const data = [{ id: '1', name: 'A' }]
function Grid() {
  const table = useCreateTable({ columns, data, enableToolbar: true })
  return <DataGrid table={table} icons={icons} toolbar={Toolbar} height={240} />
}

test('IC4: DataGrid forwards every public icon override under its own key', async () => {
  const { container } = await render(<Grid />)
  for (const name of keys) {
    expect(
      container
        .querySelector('[data-slot="' + name + '"] svg')
        ?.getAttribute('data-override'),
      name,
    ).toBe(name)
  }
})
