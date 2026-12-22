import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { useArgs } from 'storybook/preview-api'
import { expect } from 'storybook/test'

import { Segments, type SegmentOption } from '@quarelle/ui'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { WidthComparison } from './__mocks__/WidthComparison'
import { VariantGrid } from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'

const csv = { value: 'csv', label: 'CSV' }
const xlsx = { value: 'xlsx', label: 'XLSX' }
const formats = [csv, xlsx]
const allFormats = [csv, { value: 'json', label: 'JSON' }, xlsx]
const restricted = [csv, { value: 'json', label: 'JSON', disabled: true }, xlsx]
const extended = (ru: boolean) => [
  csv,
  { ...xlsx, label: ru ? 'Книга Excel (XLSX)' : 'Excel workbook (XLSX)' },
]

interface Args {
  value: string
  options: SegmentOption[]
  disabled: boolean
}

function Format({
  onChange,
  ...args
}: Args & { onChange: (value: string) => void }) {
  const ru = useStoryLocale() === 'ru'
  return (
    <UiCanvas>
      <div style={{ width: 'min(100%, 240px)', minWidth: 'min(210px, 51vw)' }}>
        <Segments
          {...args}
          aria-label={ru ? 'Формат выгрузки' : 'Export format'}
          onValueChange={onChange}
        />
      </div>
    </UiCanvas>
  )
}

const meta = {
  title: 'Quarelle/UI Kit/Segments',
  id: 'tessera-ui-segments',
  args: { value: 'csv', options: formats, disabled: false },
  render: function Playground(args) {
    const [, updateArgs] = useArgs()
    return <Format {...args} onChange={value => updateArgs({ value })} />
  },
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>

export const SegmentsPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls('value', 'options', 'disabled'),
}

function Example({
  options = formats,
  disabled = false,
}: {
  options?: SegmentOption[]
  disabled?: boolean
}) {
  const [value, setValue] = useState('csv')
  return (
    <Format
      options={options}
      disabled={disabled}
      value={value}
      onChange={setValue}
    />
  )
}

export const SegmentsVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <VariantGrid
          rows={[
            {
              label: ru ? 'Обычный' : 'Editable',
              cells: [<Example key="editable" options={allFormats} />],
            },
            {
              label: ru ? 'Недоступен JSON' : 'JSON disabled',
              cells: [<Example key="limited" options={restricted} />],
            },
            {
              label: ru ? 'Недоступна группа' : 'Group disabled',
              cells: [<Example key="disabled" options={allFormats} disabled />],
            },
          ]}
        />
      </UiCanvas>
    )
  },
  play: async ({ canvas, userEvent, globals }) => {
    if (globals.catalog !== true) return
    const [first, second] = canvas.getAllByRole('radio', { name: 'XLSX' })
    await userEvent.click(first!)
    expect(first).toBeChecked()
    expect(second).not.toBeChecked()
  },
}

export const SegmentsDisabled: Story = {
  name: 'Disabled',
  parameters: noControls(),
  render: () => <Example disabled />,
  play: async ({ canvas, globals }) => {
    if (globals.catalog !== true) return
    expect(canvas.getByRole('radiogroup')).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    expect(canvas.getByRole('radio', { name: 'CSV' })).toBeChecked()
  },
}

export const SegmentsLongLabel: Story = {
  name: 'Label overflow',
  parameters: noControls(),
  render: function LongLabel() {
    const ru = useStoryLocale() === 'ru'
    const [format, setFormat] = useState('csv')
    return (
      <UiCanvas>
        <WidthComparison limit={240}>
          <Segments
            aria-label={ru ? 'Формат выгрузки' : 'Export format'}
            value={format}
            onValueChange={setFormat}
            options={extended(ru)}
          />
        </WidthComparison>
      </UiCanvas>
    )
  },
}

export const SegmentsThree: Story = {
  name: 'With disabled option',
  parameters: noControls(),
  render: () => <Example options={restricted} />,
  play: async ({ canvas, userEvent, globals }) => {
    if (globals.catalog !== true) return
    await userEvent.click(canvas.getByRole('radio', { name: 'CSV' }))
    await userEvent.keyboard('{ArrowRight}')
    const last = canvas.getByRole('radio', { name: 'XLSX' })
    expect(last).toBeChecked()
    expect(last).toHaveFocus()
  },
}
