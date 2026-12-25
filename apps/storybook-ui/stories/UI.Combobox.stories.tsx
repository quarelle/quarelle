import { WarehouseOptions } from './__mocks__/WarehouseOptions'
import { Form as UiForm, Button, Combobox } from '@quarelle/ui'
import { LongOptions } from './__mocks__/LongOptions'
import { SelectionWidth } from './__mocks__/SelectionWidth'
import { WidthComparison } from './__mocks__/WidthComparison'
import { AsyncOptions } from './__mocks__/AsyncOptions'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent } from 'storybook/test'
import { useMemo, useState } from 'react'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import { VariantGrid } from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'
import styles from './__mocks__/Selection.module.css'

function Demo({
  multiple = false,
  moreCities = false,
  large = false,
  overflow = false,
  fixed = false,
  limits = false,
}: {
  multiple?: boolean
  moreCities?: boolean
  large?: boolean
  overflow?: boolean
  fixed?: boolean
  limits?: boolean
}) {
  const ru = useStoryLocale() === 'ru'
  const [saved, setSaved] = useState(false)
  const [single, setSingle] = useState<number | null>(large ? null : 0)
  const [many, setMany] = useState<number[]>(
    fixed
      ? [0, 2]
      : overflow
        ? Array.from({ length: 15 }, (_, i) => i)
        : moreCities
          ? [0, 1, 3, 5, 6, 7]
          : multiple && !limits
            ? [0, 1]
            : [0],
  )
  const options = useMemo(() => {
    const names = ru
      ? ['Москва', 'Казань', 'Омск', 'Самара', 'Томск']
      : ['Moscow', 'Kazan', 'Omsk', 'Samara', 'Tomsk']
    if (moreCities) {
      names.push(
        ...(ru
          ? [
              'Санкт-Петербург',
              'Екатеринбург',
              'Новосибирск',
              'Пермь',
              'Уфа',
              'Краснодар',
              'Владивосток',
            ]
          : [
              'Saint Petersburg',
              'Yekaterinburg',
              'Novosibirsk',
              'Perm',
              'Ufa',
              'Krasnodar',
              'Vladivostok',
            ]),
      )
    }
    return Array.from(
      { length: large ? 10000 : overflow ? 20 : names.length },
      (_, value) => ({
        value,
        label:
          large || overflow
            ? (ru ? 'Склад ' : 'Warehouse ') + (value + 1)
            : names[value]!,
        removable: fixed && value === 1 ? false : undefined,
        disabled: !overflow && value === 2,
      }),
    )
  }, [ru, large, overflow, fixed, moreCities])
  const label = overflow
    ? ru
      ? 'Склады для отгрузки выбранных товаров'
      : 'Warehouses for dispatching the selected items'
    : multiple
      ? ru
        ? 'Склады'
        : 'Warehouses'
      : ru
        ? 'Склад'
        : 'Warehouse'
  const field = (
    <Combobox<number>
      label={label}
      lang={ru ? 'ru' : 'en'}
      options={options}
      virtualized={large}
      {...(multiple
        ? {
            multiple: true as const,
            value: many,
            onValueChange: (keys: number[]) => {
              setMany(keys)
              setSaved(false)
            },
            minSelected: limits ? 2 : undefined,
            maxSelected: limits || fixed ? 3 : undefined,
          }
        : { value: single, onValueChange: setSingle })}
    />
  )
  return limits ? (
    <UiForm
      className={styles.growingCombobox}
      onSubmit={e => {
        e.preventDefault()
        setSaved(true)
      }}
    >
      {field}
      <div className={styles.actions}>
        <Button type="submit">{ru ? 'Применить' : 'Apply'}</Button>
        {saved && <output>{ru ? 'Сохранено' : 'Saved'}</output>}
      </div>
    </UiForm>
  ) : (
    <div
      className={
        overflow
          ? styles.overflow
          : multiple
            ? styles.growingCombobox
            : styles.panel
      }
    >
      {field}
    </div>
  )
}
type Args = { multiple: boolean; virtualized: boolean }
const meta = {
  title: 'Quarelle/UI Kit/Combobox',
  id: 'tessera-ui-combobox',
  args: { multiple: false, virtualized: false },
  argTypes: {
    multiple: { control: 'boolean' },
    virtualized: { control: 'boolean' },
  },
  render: args => (
    <UiCanvas>
      <Demo
        key={String(args.multiple) + String(args.virtualized)}
        multiple={args.multiple}
        large={args.virtualized}
      />
    </UiCanvas>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>
export const ComboboxPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls('multiple', 'virtualized'),
}
export const ComboboxVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Matrix() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <div className={styles.comboboxVariants}>
          <VariantGrid
            rows={[
              { label: ru ? 'Один' : 'Single', cells: [<Demo key="one" />] },
              {
                label: ru ? 'Несколько' : 'Multiple',
                cells: [<Demo key="many" multiple moreCities />],
              },
            ]}
          />
        </div>
      </UiCanvas>
    )
  },
}
export const ComboboxLongLabel: Story = {
  name: 'Long option labels',
  parameters: noControls(),
  render: () => <LongOptions kind="Combobox" />,
}
export const ComboboxDetails: Story = {
  name: 'Option content',
  parameters: noControls(),
  render: () => <WarehouseOptions kind="Combobox" />,
}
export const ComboboxSingle: Story = {
  tags: ['!dev'],
  name: 'Single',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Demo />
    </UiCanvas>
  ),
  play: async ({ canvas, viewMode, globals }) => {
    if (globals?.renderOnly) return
    if (viewMode === 'docs') return
    const input = canvas.getByRole('combobox') as HTMLInputElement
    const initial = input.value
    await userEvent.clear(input)
    await userEvent.keyboard('{Escape}')
    await expect(input).toHaveValue(initial)
    input.blur()
  },
}
export const ComboboxMultiple: Story = {
  tags: ['!dev'],
  name: 'Multiple',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Demo multiple />
    </UiCanvas>
  ),
}
export const ComboboxFixed: Story = {
  name: 'Fixed',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Demo multiple fixed />
    </UiCanvas>
  ),
}
export const ComboboxLimits: Story = {
  name: 'Limits',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Demo multiple limits />
    </UiCanvas>
  ),
}
function SelectedWarehouses() {
  const lang = useStoryLocale()
  const ru = lang === 'ru'
  const [single, setSingle] = useState<string | null>('north')
  const [many, setMany] = useState(['north', 'south'])
  const options = [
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
      removable: false,
    },
    { value: 'local', label: ru ? 'Казань' : 'Leeds' },
  ]
  return (
    <div style={{ display: 'grid', gap: 12, minWidth: 0 }}>
      <Combobox<string>
        lang={lang}
        label={ru ? 'Склад' : 'Warehouse'}
        options={options}
        value={single}
        onValueChange={setSingle}
      />
      <div className={styles.growingCombobox} style={{ width: '100%' }}>
        <Combobox<string>
          lang={lang}
          label={ru ? 'Склады' : 'Warehouses'}
          multiple
          options={options}
          value={many}
          onValueChange={setMany}
        />
      </div>
    </div>
  )
}

export const ComboboxLongValues: Story = {
  name: 'Long selected values',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <WidthComparison wide={540} limit={180}>
        <SelectedWarehouses />
      </WidthComparison>
    </UiCanvas>
  ),
}

export const ComboboxOverflow: Story = {
  name: 'Overflow',
  parameters: noControls(),
  render: () => (
    <SelectionWidth initial={280}>
      <Demo multiple overflow />
    </SelectionWidth>
  ),
}
export const ComboboxLargeList: Story = {
  name: 'Large List',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Demo large />
    </UiCanvas>
  ),
}
export const ComboboxRequest: Story = {
  name: 'Loading and retry',
  parameters: noControls(),
  render: () => <AsyncOptions kind="Combobox" demo="request" />,
}
export const ComboboxServerSearch: Story = {
  name: 'Server search',
  parameters: noControls(),
  render: () => <AsyncOptions kind="Combobox" demo="serverSearch" />,
}
export const ComboboxLoadMore: Story = {
  name: 'Load more',
  parameters: noControls(),
  render: () => <AsyncOptions kind="Combobox" demo="loadMore" />,
}
export const ComboboxPending: Story = {
  name: 'Pending',
  parameters: noControls(),
  render: () => <AsyncOptions kind="Combobox" demo="pending" />,
}
