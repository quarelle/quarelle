import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, userEvent } from 'storybook/test'
import { Tag, TagGroup, Button } from '@quarelle/ui'
import { VariantGrid } from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'
import styles from './__mocks__/Selection.module.css'

function Demo({ mode }: { mode: 'removal' | 'fixed' | 'keyboard' }) {
  const ru = useStoryLocale() === 'ru'
  const names = ru
    ? ['Москва', 'Казань', 'Омск', 'Самара', 'Томск']
    : ['Moscow', 'Kazan', 'Omsk', 'Samara', 'Tomsk']
  const [keys, setKeys] = useState([0, 1, 2, 3, 4])
  function remove(key: number) {
    setKeys(current => current.filter(value => value !== key))
  }
  const label = ru ? 'Склады' : 'Warehouses'
  const group = (
    <TagGroup
      label={label}
      items={keys.map(value => ({
        value,
        removable:
          mode === 'keyboard'
            ? value !== 2
            : mode !== 'fixed' || value % 2 !== 0,
        label: names[value]!,
      }))}
      removeLabel={ru ? 'Удалить' : 'Remove'}
      onRemove={remove}
    />
  )
  return (
    <UiCanvas>
      <div className={styles.panel}>
        {group}
        <div className={styles.actions}>
          <Button
            disabled={keys.length === 5}
            onClick={() => setKeys([0, 1, 2, 3, 4])}
          >
            {ru ? 'Вернуть' : 'Restore'}
          </Button>
        </div>
      </div>
    </UiCanvas>
  )
}
type Args = { removable: boolean }
function Playground({ removable }: Args) {
  const ru = useStoryLocale() === 'ru'
  const [visible, setVisible] = useState(true)
  return (
    <UiCanvas>
      {visible ? (
        <Tag
          removeLabel={ru ? 'Удалить' : 'Remove'}
          onRemove={removable ? () => setVisible(false) : undefined}
        >
          {ru ? 'Москва' : 'Moscow'}
        </Tag>
      ) : (
        <Button onClick={() => setVisible(true)}>
          {ru ? 'Вернуть' : 'Restore'}
        </Button>
      )}
    </UiCanvas>
  )
}
const meta = {
  title: 'Quarelle/UI Kit/Tag',
  id: 'tessera-ui-tag',
  args: { removable: false },
  argTypes: { removable: { control: 'boolean' } },
  render: args => <Playground key={String(args.removable)} {...args} />,
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>
export const TagPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls('removable'),
}
export const TagVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Matrix() {
    const ru = useStoryLocale() === 'ru'
    const [visible, setVisible] = useState(true)
    const name = ru ? 'Москва' : 'Moscow'
    return (
      <UiCanvas>
        <div className={styles.panel}>
          <VariantGrid
            rows={[
              {
                label: ru ? 'Обычный' : 'Default',
                cells: [<Tag key="plain">{name}</Tag>],
              },
              {
                label: ru ? 'С удалением' : 'Removable',
                cells: [
                  visible ? (
                    <Tag
                      key="removable"
                      removeLabel={ru ? 'Удалить' : 'Remove'}
                      onRemove={() => setVisible(false)}
                    >
                      {name}
                    </Tag>
                  ) : (
                    <Button key="restore" onClick={() => setVisible(true)}>
                      {ru ? 'Вернуть' : 'Restore'}
                    </Button>
                  ),
                ],
              },
            ]}
          />
        </div>
      </UiCanvas>
    )
  },
}
export const TagRemoval: Story = {
  name: 'Removal',
  parameters: noControls(),
  render: () => <Demo mode="removal" />,
}
export const TagFixed: Story = {
  name: 'Fixed',
  parameters: noControls(),
  render: () => <Demo mode="fixed" />,
}
function WarehouseTags({ width }: { width: number }) {
  const ru = useStoryLocale() === 'ru'
  const [removed, setRemoved] = useState<number[]>([])
  const name = ru
    ? 'Центральный распределительный склад Московской области'
    : 'Central distribution warehouse for the Moscow region'
  const items = [
    { value: 1, label: ru ? 'Казань' : 'Kazan' },
    {
      value: 2,
      label: ru
        ? 'Основной склад Санкт-Петербурга'
        : 'Main warehouse in Saint Petersburg',
      removable: false,
    },
    { value: 3, label: name },
  ]
  return (
    <div
      style={{
        width,
        maxWidth: '100%',
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        gap: 12,
        justifyItems: 'start',
      }}
    >
      <Tag>{name}</Tag>
      <TagGroup
        label={ru ? 'Склады' : 'Warehouses'}
        items={items.filter(item => !removed.includes(item.value))}
        removeLabel={ru ? 'Удалить' : 'Remove'}
        onRemove={key => setRemoved(current => [...current, key])}
      />
      <Button disabled={!removed.length} onClick={() => setRemoved([])}>
        {ru ? 'Вернуть' : 'Restore'}
      </Button>
    </div>
  )
}
export const TagOverflow: Story = {
  name: 'Overflow',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <VariantGrid
        rows={[480, 180].map(width => ({
          label: width + ' px',
          cells: [<WarehouseTags key={width} width={width} />],
        }))}
      />
    </UiCanvas>
  ),
}
export const TagKeyboard: Story = {
  name: 'Keyboard',
  parameters: noControls(),
  render: () => <Demo mode="keyboard" />,
  play: async ({ canvas, globals }) => {
    if (globals?.renderOnly) return
    const buttons = canvas.getAllByRole('button')
    buttons[0]!.focus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(buttons[1]).toHaveFocus()
    buttons[1]!.blur()
  },
}
