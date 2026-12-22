import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Checkbox, RadioGroup, Switch, TextField } from '@quarelle/ui'
import { UiCanvas } from '../../../../examples/storybook/shared/__mocks__/UiCanvas'
import { VariantGrid } from '../../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../../examples/storybook/shared/__mocks__/storyLocale'
import { noControls } from '../../../../examples/storybook/shared/__mocks__/controls'

const meta = {
  title: 'Quarelle/UI Kit/Standards/Color',
  id: 'tessera-ui-kit-standards-color',
  parameters: noControls(),
} satisfies Meta
export default meta

function Comparison() {
  const lang = useStoryLocale()
  const ru = lang === 'ru'
  const [chart, setChart] = useState(true)
  const name = ru ? 'Название отчёта' : 'Report name'
  const code = ru ? 'Код отчёта' : 'Report code'
  return (
    <UiCanvas>
      <VariantGrid
        columns={
          ru
            ? ['График', 'Формат', 'Архив', 'Значение', 'Заполнитель']
            : ['Chart', 'Format', 'Archive', 'Value', 'Placeholder']
        }
        rows={['default', 'readOnly', 'disabled'].map(label => {
          const state = {
            readOnly: label === 'readOnly',
            disabled: label === 'disabled',
          }
          return {
            label,
            cells: [
              <Checkbox
                key="chart"
                {...state}
                checked={label === 'default' ? chart : true}
                onCheckedChange={setChart}
                label={ru ? 'Добавить график' : 'Include a chart'}
              />,
              <RadioGroup
                key="format"
                {...state}
                defaultValue="pdf"
                aria-label={ru ? 'Формат' : 'Format'}
              >
                <RadioGroup.Item value="pdf">PDF</RadioGroup.Item>
                <RadioGroup.Item value="csv">CSV</RadioGroup.Item>
              </RadioGroup>,
              <Switch
                key="archive"
                {...state}
                defaultChecked
                aria-label={ru ? 'Создать архив' : 'Create archive'}
              />,
              <div key="name" style={{ width: 148 }}>
                <TextField
                  {...state}
                  lang={lang}
                  label={name}
                  defaultValue={ru ? 'Июнь' : 'June'}
                />
              </div>,
              <div key="code" style={{ width: 148 }}>
                <TextField
                  {...state}
                  lang={lang}
                  label={code}
                  placeholder={ru ? 'Например, Q2' : 'For example, Q2'}
                />
              </div>,
            ],
          }
        })}
      />
    </UiCanvas>
  )
}

export const StateContrast: StoryObj<typeof meta> = {
  name: 'State contrast',
  render: () => <Comparison />,
}
