import { useState } from 'react'
import { Select, Combobox, ListBox } from '@quarelle/ui'
import { useStoryLocale } from '../../../../examples/storybook/shared/__mocks__/storyLocale'
import { storyCaption } from '../../../../examples/storybook/shared/__mocks__/VariantGrid'
import { UiCanvas } from '../../../../examples/storybook/shared/__mocks__/UiCanvas'

const warehouses = [
  {
    code: 'MSK',
    city: ['Москва', 'Moscow'],
    address: ['Улица Лесная, 12', '12 Lesnaya St'],
  },
  {
    code: 'KZN',
    city: ['Казань', 'Kazan'],
    address: ['Улица Мира, 5', '5 Mira St'],
  },
  {
    code: 'OMS',
    city: ['Омск', 'Omsk'],
    address: ['Улица Центральная, 9', '9 Tsentralnaya St'],
  },
] as const

export function WarehouseOptions({
  kind,
}: {
  kind: 'Select' | 'Combobox' | 'ListBox'
}) {
  const ru = useStoryLocale() === 'ru'
  const [value, setValue] = useState<number | null>(0)
  const index = ru ? 0 : 1
  const options = warehouses.map((record, id) => ({
    value: id,
    label: record.city[index],
    record,
  }))
  type Item = (typeof options)[number]
  const common = {
    options,
    value,
    onValueChange: setValue,
    label: ru ? 'Склад' : 'Warehouse',
    getOptionContent: ({ option }: { option: Item }) => ({
      description: option.record.address[index],
      end: <span style={storyCaption}>{option.record.code}</span>,
    }),
  }
  const getValueContent = ({ option }: { option: Item }) => ({
    start: <span style={storyCaption}>{option.record.code}</span>,
  })
  return (
    <UiCanvas>
      <div style={{ width: 300, maxWidth: '100%' }}>
        {kind === 'ListBox' ? (
          <ListBox {...common} />
        ) : kind === 'Select' ? (
          <Select {...common} getValueContent={getValueContent} />
        ) : (
          <Combobox {...common} getValueContent={getValueContent} />
        )}
      </div>
    </UiCanvas>
  )
}
