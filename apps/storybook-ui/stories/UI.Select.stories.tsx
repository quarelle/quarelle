import { WarehouseOptions } from './__mocks__/WarehouseOptions'
import { Form as UiForm, Button, Select } from '@quarelle/ui'
import { LongOptions } from './__mocks__/LongOptions'
import { SelectionWidth } from './__mocks__/SelectionWidth'
import { AsyncOptions } from './__mocks__/AsyncOptions'
import { useMemo, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within, waitFor } from 'storybook/test'
import type { Key } from '../../../libs/ui/selection-model/src'
import styles from './UI.Select.module.css'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import {
  VariantGrid,
  storyCaption,
} from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'

function Warehouses({
  multiple = false,
  searchable = false,
  large = false,
  limits = false,
  overflow = false,
  keyboard = false,
}: {
  multiple?: boolean
  searchable?: boolean
  large?: boolean
  limits?: boolean
  overflow?: boolean
  keyboard?: boolean
}) {
  const ru = useStoryLocale() === 'ru'
  const [one, setOne] = useState<Key | null>(0)
  const [many, setMany] = useState<Key[]>(
    overflow ? [0, false, 1, '1', 4, 5] : [0, 1],
  )
  const [saved, setSaved] = useState(false)
  const options = useMemo(() => {
    const cities = ru
      ? ['Москва', 'Казань', 'Омск', 'Самара', 'Томск', 'Екатеринбург']
      : ['Moscow', 'Kazan', 'Omsk', 'Samara', 'Tomsk', 'Yekaterinburg']
    const keys = [0, false, 1, '1']
    return Array.from({ length: large ? 10000 : cities.length }, (_, i) => ({
      label: large ? (ru ? 'Склад ' : 'Warehouse ') + (i + 1) : cities[i]!,
      value: keys[i] ?? i,
      disabled: keyboard && i === 1,
    }))
  }, [large, ru, keyboard])
  const label = overflow
    ? ru
      ? 'Склады для отгрузки выбранных товаров'
      : 'Warehouses for dispatching the selected items'
    : limits
      ? ru
        ? 'Выберите два склада'
        : 'Select two warehouses'
      : multiple
        ? ru
          ? 'Несколько складов'
          : 'Multiple warehouses'
        : ru
          ? 'Один склад'
          : 'One warehouse'
  const common = {
    lang: ru ? 'ru' : 'en',
    options,
    label,
    searchable,
    virtualized: large,
  }
  if (!multiple)
    return <Select<Key> {...common} value={one} onValueChange={setOne} />
  const select = (
    <Select<Key>
      {...common}
      multiple
      value={many}
      onValueChange={next => {
        setMany(next)
        setSaved(false)
      }}
      minSelected={limits ? 2 : undefined}
      maxSelected={limits ? 2 : undefined}
    />
  )
  return limits ? (
    <UiForm
      className={styles.stack}
      onSubmit={event => {
        event.preventDefault()
        setSaved(true)
      }}
    >
      {select}
      <div className={styles.actions}>
        <Button type="submit">{ru ? 'Применить' : 'Apply'}</Button>
        {saved && (
          <output style={storyCaption}>{ru ? 'Применено' : 'Applied'}</output>
        )}
      </div>
    </UiForm>
  ) : (
    select
  )
}
type Args = { multiple: boolean; searchable: boolean }
const meta = {
  title: 'Quarelle/UI Kit/Select',
  id: 'tessera-ui-select',
  args: { multiple: false, searchable: false },
  argTypes: {
    multiple: { control: 'boolean' },
    searchable: { control: 'boolean' },
  },
  render: args => (
    <UiCanvas>
      <div className={styles.stack}>
        <Warehouses {...args} />
      </div>
    </UiCanvas>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>
export const SelectPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls('multiple', 'searchable'),
}
export const SelectVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Matrix() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <div className={styles.matrix}>
          <VariantGrid
            rows={[false, true].map(searchable => ({
              label: searchable
                ? ru
                  ? 'С поиском'
                  : 'With search'
                : ru
                  ? 'Без поиска'
                  : 'Without search',
              cells: [
                <div key="fields" className={styles.stack}>
                  <Warehouses searchable={searchable} />
                  <Warehouses multiple searchable={searchable} />
                </div>,
              ],
            }))}
          />
        </div>
      </UiCanvas>
    )
  },
  play: async ({ canvas, userEvent, globals }) => {
    if (globals.catalog !== true) return
    const trigger = canvas.getAllByRole('button')[1]!
    await userEvent.click(trigger)
    const item = (await within(document.body).findAllByRole('option'))[1]!
    await userEvent.click(item)
    await waitFor(() => expect(item).toHaveAttribute('aria-selected', 'true'))
    await userEvent.keyboard('{Escape}')
  },
}
export const SelectLongLabel: Story = {
  name: 'Long option labels',
  parameters: noControls(),
  render: () => <LongOptions kind="Select" />,
}
export const SelectDetails: Story = {
  name: 'Option content',
  parameters: noControls(),
  render: () => <WarehouseOptions kind="Select" />,
}
export const SelectSearch: Story = {
  parameters: noControls(),
  name: 'Search',
  render: () => (
    <UiCanvas>
      <div className={styles.stack}>
        <Warehouses searchable multiple />
      </div>
    </UiCanvas>
  ),
}
export const SelectLimits: Story = {
  parameters: noControls(),
  name: 'Limits',
  render: () => (
    <UiCanvas>
      <Warehouses searchable multiple limits />
    </UiCanvas>
  ),
}
export const SelectLongValues: Story = {
  name: 'Long selected values',
  parameters: noControls(),
  render: function LongValues() {
    const lang = useStoryLocale()
    const ru = lang === 'ru'
    const [single, setSingle] = useState<string | null>('north')
    const [many, setMany] = useState(['north', 'south'])
    const options = useMemo(
      () => [
        {
          value: 'north',
          label: ru
            ? 'Северный распределительный центр'
            : 'Northern distribution centre',
        },
        {
          value: 'south',
          label: ru
            ? 'Южный распределительный центр'
            : 'Southern distribution centre',
        },
        { value: 'local', label: ru ? 'Казань' : 'Leeds' },
      ],
      [ru],
    )
    return (
      <UiCanvas>
        <VariantGrid
          rows={[540, 330, 180].map(width => ({
            label: width + ' px',
            cells: [
              <div
                key={width}
                className={styles.stack}
                style={{ width, maxWidth: '100%' }}
              >
                <Select<string>
                  lang={lang}
                  label={ru ? 'Склад' : 'Warehouse'}
                  options={options}
                  value={single}
                  onValueChange={setSingle}
                />
                <Select<string>
                  lang={lang}
                  label={ru ? 'Склады' : 'Warehouses'}
                  options={options}
                  multiple
                  value={many}
                  onValueChange={setMany}
                />
              </div>,
            ],
          }))}
        />
      </UiCanvas>
    )
  },
}

export const SelectOverflow: Story = {
  parameters: noControls(),
  name: 'Overflow',
  render: () => (
    <SelectionWidth initial={210}>
      <Warehouses multiple overflow />
    </SelectionWidth>
  ),
}
export const SelectLargeList: Story = {
  parameters: noControls(),
  name: 'Large list',
  render: () => (
    <UiCanvas>
      <div className={styles.stack}>
        <Warehouses large />
        <Warehouses multiple searchable large />
      </div>
    </UiCanvas>
  ),
}

export const SelectRequest: Story = {
  name: 'Loading and retry',
  parameters: noControls(),
  render: () => <AsyncOptions kind="Select" demo="request" />,
}
export const SelectServerSearch: Story = {
  name: 'Server search',
  parameters: noControls(),
  render: () => <AsyncOptions kind="Select" demo="serverSearch" />,
}
export const SelectLoadMore: Story = {
  name: 'Load more',
  parameters: noControls(),
  render: () => <AsyncOptions kind="Select" demo="loadMore" />,
}
export const SelectPending: Story = {
  name: 'Pending',
  parameters: noControls(),
  render: () => <AsyncOptions kind="Select" demo="pending" />,
}
export const SelectKeyboard: Story = {
  parameters: noControls(),
  name: 'Keyboard',
  render: () => (
    <UiCanvas>
      <div className={styles.stack}>
        <Warehouses keyboard />
        <Warehouses keyboard multiple />
      </div>
    </UiCanvas>
  ),
}
