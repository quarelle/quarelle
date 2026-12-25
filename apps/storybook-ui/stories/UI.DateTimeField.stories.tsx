import { WidthComparison } from './__mocks__/WidthComparison'
import { meetingDates } from './__mocks__/meetingDates'
import { useEffect, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { expect, userEvent } from 'storybook/test'
import { DateTimeField } from '@quarelle/ui'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { VariantGrid } from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useFieldPlayground } from './__mocks__/useFieldPlayground'
import {
  useStoryGridLocale,
  useStoryLocale,
} from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'
import styles from './__mocks__/TextFieldExamples.module.css'

interface Args {
  value: string | null
  language?: string
  step: number
  readOnly: boolean
  disabled: boolean
  pending: boolean
}
function Example({
  hints,
  step = 15,
  value = '2026-03-12T14:30',
  language,
  readOnly,
  disabled,
  pending,
  events,
  remote,
  invalid,
  longLabel,
  width = 288,
  commit,
}: Partial<Args> & {
  hints?: boolean
  events?: boolean
  remote?: boolean
  invalid?: boolean
  longLabel?: boolean
  width?: number
  commit?: (v: string | null) => void
}) {
  const ru = useStoryLocale() === 'ru'
  const locale = useStoryGridLocale()
  const local = useFieldPlayground(value)
  const [saved, setSaved] = useState(value)
  const [month, setMonth] = useState('2026-03')
  const [loaded, setLoaded] = useState('2026-03')
  const loading = month !== loaded
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setLoaded(month), 1500)
    return () => clearTimeout(timer)
  }, [month, loading])
  return (
    <div className={styles.stack} style={{ width }}>
      <DateTimeField
        {...local}
        step={step}
        {...(hints ? meetingDates(ru) : {})}
        locale={language ?? locale}
        label={
          longLabel
            ? ru
              ? 'Дата и время первой встречи с клиентом'
              : 'Date and time of the first client meeting'
            : ru
              ? 'Начало встречи'
              : 'Meeting start'
        }
        readOnly={readOnly}
        disabled={disabled}
        pending={pending}
        isTimeDisabled={
          invalid || remote
            ? (day, time) =>
                day.endsWith('-12') &&
                (time.startsWith('13:') || time === '14:15')
            : undefined
        }
        description={
          invalid
            ? ru
              ? '12 марта заняты весь час с 13:00 и время 14:15.'
              : 'On March 12, 1:00–1:59 PM and 2:15 PM are booked.'
            : undefined
        }
        {...(remote
          ? {
              month,
              onMonthChange: setMonth,
              loading,
              isDateDisabled: (day: string) => day.endsWith('-13'),
            }
          : {})}
        onValueCommitted={next => {
          setSaved(next)
          commit?.(next)
        }}
      />
      {loading && (
        <span role="status" className={styles.caption}>
          {ru ? 'Проверяем доступность' : 'Checking availability'} · {month}
        </span>
      )}
      {(events || remote || value === null) && (
        <div className={styles.caption}>
          <div>
            <code>value</code> · {local.value ?? '—'}
          </div>
          <div>
            {ru ? 'Подтверждено' : 'Committed'} · {saved ?? '—'}
          </div>
        </div>
      )}
    </div>
  )
}
const meta = {
  title: 'Quarelle/UI Kit/DateTimeField',
  id: 'tessera-ui-datetimefield',
  args: {
    step: 15,
    value: '2026-03-12T14:30',
    readOnly: false,
    disabled: false,
    pending: false,
  },
  argTypes: {
    step: { control: { type: 'number', min: 1, max: 60 } },
    value: { control: 'text' },
    language: { control: 'select', options: ['ru-RU', 'en-US', 'de-DE'] },
  },
  render: args => (
    <UiCanvas>
      <Example {...args} />
    </UiCanvas>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>
export const DateTimeFieldPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls(
    'value',
    'language',
    'step',
    'readOnly',
    'disabled',
    'pending',
  ),
  render: function Playground(args) {
    const [, update] = useArgs()
    return (
      <UiCanvas>
        <Example {...args} commit={value => update({ value })} />
      </UiCanvas>
    )
  },
}
export const DateTimeFieldVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <VariantGrid
          columns={['ru-RU', 'en-US']}
          rows={[
            { label: ru ? 'Обычное' : 'Default' },
            { label: ru ? 'Только чтение' : 'Read only', readOnly: true },
            { label: ru ? 'Недоступно' : 'Disabled', disabled: true },
            { label: ru ? 'Сохранение' : 'Pending', pending: true },
          ].map(({ label, ...state }) => ({
            label,
            cells: ['ru-RU', 'en-US'].map(language => (
              <Example
                key={language}
                width={244}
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
export const DateTimeFieldEvents: Story = {
  name: 'Events',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example events />
    </UiCanvas>
  ),
  play: async ({ canvasElement, globals }) => {
    if (globals?.renderOnly) return
    const d = canvasElement.querySelector<HTMLElement>('[data-segment="day"]')!
    d.focus()
    await userEvent.keyboard('{ArrowUp}')
    await expect(d).toHaveAttribute('aria-valuenow', '13')
    await userEvent.keyboard('{Escape}')
    await expect(d).toHaveAttribute('aria-valuenow', '12')
    d.blur()
  },
}
export const DateTimeFieldOverflow: Story = {
  name: 'Overflow',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <WidthComparison wide={480} limit={168}>
        <Example longLabel width={480} />
      </WidthComparison>
    </UiCanvas>
  ),
}
export const DateTimeFieldDateTooltips: Story = {
  name: 'Date tooltips',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example hints />
    </UiCanvas>
  ),
}
export const DateTimeFieldEmpty: Story = {
  name: 'Empty',
  parameters: noControls(),
  args: { value: null },
}
export const DateTimeFieldInvalid: Story = {
  name: 'Invalid',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example invalid events />
    </UiCanvas>
  ),
}
export const DateTimeFieldLoading: Story = {
  name: 'Loading',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example remote />
    </UiCanvas>
  ),
}
export const DateTimeFieldPending: Story = {
  name: 'Pending',
  parameters: noControls(),
  args: { pending: true },
}
export const DateTimeFieldReadOnly: Story = {
  name: 'Read only',
  parameters: noControls(),
  args: { readOnly: true },
}
export const DateTimeFieldDisabled: Story = {
  name: 'Disabled',
  parameters: noControls(),
  args: { disabled: true },
}
