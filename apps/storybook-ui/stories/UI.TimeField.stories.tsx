import { WidthComparison } from './__mocks__/WidthComparison'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, userEvent } from 'storybook/test'
import { useArgs } from 'storybook/preview-api'
import { PublicTimeField as TimeField } from '../../../libs/ui/calendar/src/time/TimeField'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import {
  useStoryGridLocale,
  useStoryLocale,
} from '../../../examples/storybook/shared/__mocks__/storyLocale'
import { VariantGrid } from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useFieldPlayground } from './__mocks__/useFieldPlayground'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'
import styles from './__mocks__/TextFieldExamples.module.css'

interface Args {
  value: string
  language?: string
  step: number
  disabled: boolean
  readOnly: boolean
}
function Example({
  value = '09:30',
  language,
  step,
  readOnly,
  disabled,
  longLabel,
  width = 240,
  events,
  invalid,
  commit,
}: Partial<Args> & {
  longLabel?: boolean
  width?: number
  events?: boolean
  invalid?: boolean
  commit?: (value: string) => void
}) {
  const ru = useStoryLocale() === 'ru'
  const locale = useStoryGridLocale()
  const local = useFieldPlayground(value)
  const [saved, setSaved] = useState(value)
  const tooEarly = invalid && local.value && local.value < '09:00'
  return (
    <div className={styles.stack} style={{ width }}>
      <TimeField
        {...local}
        locale={language ?? locale}
        label={
          longLabel
            ? ru
              ? 'Время начала встречи с клиентом'
              : 'Start time of the client meeting'
            : ru
              ? 'Начало встречи'
              : 'Meeting start'
        }
        step={step}
        disabled={disabled}
        readOnly={readOnly}
        description={
          invalid
            ? ru
              ? 'Переговорная доступна с 09:00.'
              : 'The room is available from 09:00.'
            : undefined
        }
        error={
          tooEarly
            ? ru
              ? 'Выберите 09:00 или позже.'
              : 'Choose 09:00 or later.'
            : undefined
        }
        onValueCommitted={next => {
          setSaved(next)
          commit?.(next)
        }}
      />
      {events && (
        <div className={styles.result}>
          <div>
            <code>value</code> · {local.value || '—'}
          </div>
          <div>
            {ru ? 'Подтверждено' : 'Committed'} · {saved || '—'}
          </div>
        </div>
      )}
    </div>
  )
}
const meta = {
  title: 'Quarelle/UI Kit/TimeField',
  id: 'tessera-ui-timefield',
  args: { value: '09:30', step: 1, disabled: false, readOnly: false },
  argTypes: {
    value: { control: 'text' },
    language: { control: 'select', options: ['en-US', 'ru-RU', 'de-DE'] },
    step: { control: { type: 'number', min: 1, max: 60, step: 1 } },
  },
  render: args => (
    <UiCanvas>
      <Example {...args} />
    </UiCanvas>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>
export const TimeFieldPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls(
    'value',
    'language',
    'step',
    'readOnly',
    'disabled',
  ),
  render: function Playground(args) {
    const [, updateArgs] = useArgs()
    return (
      <UiCanvas>
        <Example {...args} commit={value => updateArgs({ value })} />
      </UiCanvas>
    )
  },
}
export const TimeFieldVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <VariantGrid
          columns={['12 h', '24 h']}
          rows={[
            { label: ru ? 'Обычное' : 'Default' },
            { label: ru ? 'Только чтение' : 'Read only', readOnly: true },
            { label: ru ? 'Недоступно' : 'Disabled', disabled: true },
          ].map(({ label, ...state }) => ({
            label,
            cells: ['en-US', 'ru-RU'].map(language => (
              <Example
                key={language}
                width={176}
                value="18:45"
                language={language}
                {...state}
              />
            )),
          }))}
        />
      </UiCanvas>
    )
  },
}
export const TimeField24: Story = {
  tags: ['!dev'],
  name: '24-hour',
  parameters: noControls(),
  args: { value: '18:45', language: 'ru-RU' },
}
export const TimeFieldStep: Story = {
  name: 'Step 15 minutes',
  parameters: noControls(),
  args: { value: '10:15', step: 15 },
  play: async ({ canvas, globals }) => {
    if (globals?.renderOnly) return
    const minutes = canvas.getAllByRole('spinbutton')[1]!
    minutes.focus()
    await userEvent.keyboard('{ArrowUp}')
    await expect(minutes).toHaveAttribute('aria-valuenow', '30')
    await userEvent.keyboard('{ArrowDown}')
    minutes.blur()
  },
}
export const TimeFieldEvents: Story = {
  name: 'Events',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example events />
    </UiCanvas>
  ),
}
export const TimeFieldOverflow: Story = {
  name: 'Overflow',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <WidthComparison wide={480} limit={156}>
        <Example value="23:59" language="en-US" longLabel width={480} />
      </WidthComparison>
    </UiCanvas>
  ),
}
export const TimeFieldEmpty: Story = {
  name: 'Empty',
  parameters: noControls(),
  args: { value: '' },
}
export const TimeFieldInvalid: Story = {
  name: 'Invalid',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example invalid value="08:30" />
    </UiCanvas>
  ),
}
export const TimeFieldReadOnly: Story = {
  name: 'Read only',
  parameters: noControls(),
  args: { readOnly: true },
}
export const TimeFieldDisabled: Story = {
  name: 'Disabled',
  parameters: noControls(),
  args: { disabled: true },
}
