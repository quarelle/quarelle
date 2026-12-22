import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type CSSProperties } from 'react'
import {
  Checkbox,
  Combobox,
  NumberField,
  PhoneField,
  TextField,
} from '@quarelle/ui'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { storyCaption } from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import { noControls } from '../../../examples/storybook/shared/__mocks__/controls'

const pairs = [
  [28, 24],
  [32, 24],
  [40, 28],
] as const

function Comparison() {
  const lang = useStoryLocale()
  const ru = lang === 'ru'
  const [pending, setPending] = useState(false)
  const [city, setCity] = useState<string | null>('london')
  const options = [
    { value: 'london', label: ru ? 'Лондон' : 'London' },
    { value: 'leeds', label: ru ? 'Лидс' : 'Leeds' },
  ]
  return (
    <UiCanvas>
      <div
        style={{
          display: 'grid',
          gap: 20,
          width: 840,
          maxWidth: '100%',
          minWidth: 0,
        }}
      >
        <Checkbox checked={pending} onCheckedChange={setPending}>
          {ru ? 'Сохранение выбора города' : 'Saving the city selection'}
        </Checkbox>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,240px),1fr))',
            gap: '12px 24px',
          }}
        >
          {pairs.map(([height, size]) => (
            <section
              key={height}
              style={
                {
                  '--qrl-comp-field-height': height + 'px',
                  '--qrl-comp-button-size-compact': size + 'px',
                  display: 'grid',
                  gridRow: 'span 5',
                  gridTemplateRows: 'subgrid',
                  alignItems: 'start',
                  minWidth: 0,
                  gap: 12,
                } as CSSProperties
              }
            >
              <span style={storyCaption}>
                {ru ? 'Поле' : 'Field'} {height} · {ru ? 'кнопка' : 'button'}{' '}
                {size} · {ru ? 'отступ' : 'inset'} {(height - size) / 2} px
              </span>
              <TextField
                lang={lang}
                label={ru ? 'Имя' : 'Name'}
                defaultValue="Alex"
                clearable
              />
              <PhoneField
                lang={lang}
                label={ru ? 'Телефон' : 'Phone'}
                defaultCountry="GB"
                defaultValue="02079460958"
                clearable
              />
              <NumberField
                lang={lang}
                label={ru ? 'Количество' : 'Quantity'}
                defaultValue={12}
                showStepper
              />
              <Combobox
                label={ru ? 'Город' : 'City'}
                options={options}
                value={city}
                onValueChange={setCity}
                pending={pending}
              />
            </section>
          ))}
        </div>
      </div>
    </UiCanvas>
  )
}
const meta = {
  title: 'Quarelle/Common/Geometry',
  id: 'tessera-common-geometry',
  parameters: noControls(),
  render: () => <Comparison />,
} satisfies Meta
export default meta
export const FieldActions: StoryObj<typeof meta> = { name: 'Field actions' }
