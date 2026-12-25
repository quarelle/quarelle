import { WidthComparison } from './__mocks__/WidthComparison'
import { meetingDates } from './__mocks__/meetingDates'
import { useEffect, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { expect, userEvent } from 'storybook/test'
import { DateField } from '@quarelle/ui'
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
  readOnly: boolean
  disabled: boolean
  pending: boolean
}
function Example({
  hints,
  value = '2026-03-12',
  language,
  readOnly,
  disabled,
  pending,
  events,
  remote,
  invalid,
  longLabel,
  width = 240,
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
      <DateField
        {...local}
        {...(hints ? meetingDates(ru) : {})}
        locale={language ?? locale}
        label={
          longLabel
            ? ru
              ? 'Дата первой встречи с клиентом'
              : 'Date of the first client meeting'
            : ru
              ? 'Дата встречи'
              : 'Meeting date'
        }
        readOnly={readOnly}
        disabled={disabled}
        pending={pending}
        error={
          invalid &&
          local.value &&
          [0, 6].includes(new Date(local.value + 'T00:00:00Z').getUTCDay())
            ? ru
              ? 'Выберите другой день.'
              : 'Choose another day.'
            : undefined
        }
        description={
          invalid
            ? ru
              ? 'Встречи проходят по будням.'
              : 'Meetings take place on weekdays.'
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
      {(events || remote) && (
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
  title: 'Quarelle/UI Kit/DateField',
  id: 'tessera-ui-datefield',
  args: {
    value: '2026-03-12',
    readOnly: false,
    disabled: false,
    pending: false,
  },
  argTypes: {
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
export const DateFieldPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls(
    'value',
    'language',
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
export const DateFieldVariants: Story = {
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
                width={188}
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
export const DateFieldEvents: Story = {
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
export const DateFieldOverflow: Story = {
  name: 'Overflow',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <WidthComparison wide={480} limit={126}>
        <Example longLabel width={480} />
      </WidthComparison>
    </UiCanvas>
  ),
}
export const DateFieldDateTooltips: Story = {
  name: 'Date tooltips',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example hints />
    </UiCanvas>
  ),
}
export const DateFieldEmpty: Story = {
  name: 'Empty',
  parameters: noControls(),
  args: { value: null },
}
export const DateFieldInvalid: Story = {
  name: 'Invalid',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example invalid value="2026-03-14" />
    </UiCanvas>
  ),
}
export const DateFieldLoading: Story = {
  name: 'Loading',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example remote />
    </UiCanvas>
  ),
}
export const DateFieldPending: Story = {
  name: 'Pending',
  parameters: noControls(),
  args: { pending: true },
}
export const DateFieldReadOnly: Story = {
  name: 'Read only',
  parameters: noControls(),
  args: { readOnly: true },
}
export const DateFieldDisabled: Story = {
  name: 'Disabled',
  parameters: noControls(),
  args: { disabled: true },
}
