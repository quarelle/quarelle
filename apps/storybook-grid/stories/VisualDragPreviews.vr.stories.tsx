import type { CSSProperties } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import type { Table } from '../../../libs/grid/types/src'
import { useCreateTable } from '@quarelle/core'
import { OverlayBodyRow } from '../../../libs/plugins/dnd/src/OverlayBodyRow'
import { OverlayHeadCell } from '../../../libs/plugins/dnd/src/OverlayHeadCell'
import { getHeaderSizeVariable } from '../../../libs/grid/rendering/src/viewport/columnSizes'
import { DATA_GRID_THEME_CLASS } from '../../../libs/grid/rendering/src/theme'
import { DragHandler } from '../../../libs/plugins/dnd/src/DragHandler'
import { VariantGrid } from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { useStoryText } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import { noControls } from './__mocks__/utils/dataGridControls'

const data = [{ id: 'alice', name: 'Alice Smith' }]
function Name() {
  const text = useStoryText()
  return text({ ru: 'Имя', en: 'Name' })
}
const columns = [{ id: 'name', accessorKey: 'name', header: Name, size: 160 }]

// PK21. Останавливаем кадр перетаскивания без запуска сенсоров и анимации.
function Previews() {
  const text = useStoryText()
  // Внутренние превью принимают Table<any, any> независимо от набора плагинов.
  const table = useCreateTable({
    data,
    columns,
    getRowId: item => item.id,
  }) as unknown as Table<any, any>
  const firstCell = table.getRowModel().rows[0]!.getVisibleCells()[0]!
  const header = table.getHeaderGroups()[0]!.headers[0]!
  const row = (count?: number, invalid = false) => (
    <div
      data-row-drop-invalid={invalid || undefined}
      style={{ paddingBlock: 6, paddingInline: 16 }}
    >
      <OverlayBodyRow
        firstCell={firstCell}
        withCount={count !== undefined}
        subRowsCount={count}
        handle={<DragHandler id="" type="row" />}
      />
    </div>
  )
  return (
    <UiCanvas>
      <div
        className={DATA_GRID_THEME_CLASS}
        style={
          {
            [getHeaderSizeVariable(header.id)]: header.getSize() + 'px',
            width: 460,
            maxWidth: '100%',
            '--story-variant-columns': 'max-content max-content',
            paddingBlock: 8,
          } as CSSProperties
        }
      >
        <VariantGrid
          rows={[
            { label: text({ ru: 'Строка', en: 'Row' }), cells: [row()] },
            {
              label: text({ ru: 'С вложенными строками', en: 'With children' }),
              cells: [row(12)],
            },
            {
              label: text({ ru: 'Перенос запрещён', en: 'Invalid drop' }),
              cells: [row(undefined, true)],
            },
            {
              label: text({ ru: 'Колонка', en: 'Column' }),
              cells: [
                <div key="column" style={{ paddingInline: 16 }}>
                  <OverlayHeadCell header={header} />
                </div>,
              ],
            },
          ]}
        />
      </div>
    </UiCanvas>
  )
}
const meta = {
  title: 'Quarelle/Visual tests/Drag previews',
  tags: ['!dev'],
  // Сохраняем идентификатор снимка Variants в Chromatic.
  id: 'tessera-ui-dragcloud',
  render: () => <Previews />,
} satisfies Meta
export default meta
export const DragCloudVariants: StoryObj<typeof meta> = {
  name: 'Variants',
  parameters: noControls(),
}
