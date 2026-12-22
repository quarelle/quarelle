import type { SortablePinsProps } from '../../../../grid/engine/src/extensions/pluginWrappers'
import { SortableContext } from '@dnd-kit/sortable'
import { useLocalization } from '../../../../grid/engine/src/localization'
import { PinnedHandleContext } from '../../../dnd/src/pinnedHandle'
import { windowedListSortingStrategy } from '../../../dnd/src/windowedListSortingStrategy'
import { rowPinningLabels } from '../../../row-pinning/src/labels'
export const SortablePins = ({
  table,
  rows,
  side,
  render,
  movePinnedRow,
}: SortablePinsProps) => {
  const labels = rowPinningLabels(useLocalization())
  const sorted = !!table.atoms.sorting?.get()?.length
  return (
    <SortableContext
      items={rows.map(row => row.id)}
      strategy={windowedListSortingStrategy}
    >
      {rows.map((row, index) => {
        const drop = (target: string) => movePinnedRow(table, row, side, target)
        return (
          <PinnedHandleContext.Provider
            key={row.id}
            value={{
              side,
              drop,
              reason: sorted ? labels.sorted : undefined,
              items: () => [
                {
                  id: 'moveUp',
                  label: labels.up,
                  disabled: index === 0,
                  onSelect: () => drop(rows[index - 1]!.id),
                },
                {
                  id: 'moveDown',
                  label: labels.down,
                  disabled: index === rows.length - 1,
                  onSelect: () => drop(rows[index + 1]!.id),
                },
              ],
            }}
          >
            {render(row, index)}
          </PinnedHandleContext.Provider>
        )
      })}
    </SortableContext>
  )
}
