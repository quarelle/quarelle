import { meetingDates } from './__mocks__/meetingDates'
import { useEffect, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent } from 'storybook/test'
import { PublicCalendar as Calendar } from '../../../libs/ui/calendar/src'
import {
  UiLocaleProvider,
  type CalendarRange as RangeValue,
} from '@quarelle/ui'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { VariantGrid } from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import {
  useStoryGridLocale,
  useStoryLocale,
} from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'
import styles from './__mocks__/TextFieldExamples.module.css'

type Args = {
  mode: 'single' | 'range'
  required: boolean
  locale?: string
  timeZone?: string
}
const unavailable = (date: string) =>
  ['06', '13', '20', '27'].includes(date.slice(-2))
function Example({
  hints,
  mode = 'single',
  required,
  locale,
  timeZone,
  empty,
  restriction,
  monthControl,
}: Partial<Args> & {
  hints?: boolean
  empty?: boolean
  restriction?: 'disabled' | 'loading'
  monthControl?: boolean
}) {
  const ru = useStoryLocale() === 'ru'
  const storyLocale = useStoryGridLocale()
  const [day, setDay] = useState<string | null>(empty ? null : '2026-03-12')
  const [range, setRange] = useState<RangeValue>({
    from: '2026-03-09',
    to: '2026-03-17',
  })
  const [month, setMonth] = useState('2026-03')
  const [loaded, setLoaded] = useState(month)
  const loading = restriction === 'loading' && loaded !== month
  useEffect(() => {
    if (!loading) return
    const id = setTimeout(() => setLoaded(month), 1500)
    return () => clearTimeout(id)
  }, [loading, month])
  const shared = {
    locale: locale ?? storyLocale,
    timeZone,
    ...(monthControl || restriction === 'loading'
      ? { month, onMonthChange: setMonth }
      : {}),
    isDateDisabled:
      restriction === 'loading'
        ? (date: string) =>
            date.startsWith(loaded) &&
            (date === '2026-04-12' || unavailable(date))
        : restriction
          ? unavailable
          : undefined,
    ...(hints ? meetingDates(ru) : {}),
    loading,
  }
  const value =
    mode === 'single'
      ? day
      : [range.from, range.to].map(value => value ?? '…').join(' – ')
  return (
    <div className={styles.stack} style={{ width: 240 }}>
      {mode === 'range' ? (
        <Calendar
          {...shared}
          mode="range"
          value={range}
          onValueChange={setRange}
        />
      ) : (
        <Calendar
          {...shared}
          mode="single"
          required={required}
          value={day}
          onValueChange={setDay}
        />
      )}
      {monthControl && (
        <div className={styles.caption}>
          {ru ? 'Месяц' : 'Month'} · {month}
        </div>
      )}
      <output className={styles.result}>
        {value ?? (ru ? 'Дата не выбрана' : 'No date selected')}
      </output>
    </div>
  )
}
const meta = {
  title: 'Quarelle/UI Kit/Calendar',
  id: 'tessera-ui-calendar',
  args: { mode: 'single', required: false },
  argTypes: {
    mode: { control: 'inline-radio', options: ['single', 'range'] },
    required: { control: 'boolean', if: { arg: 'mode', eq: 'single' } },
    locale: { control: 'select', options: ['ru-RU', 'en-US', 'en-GB'] },
    timeZone: {
      control: 'select',
      options: [
        'Asia/Singapore',
        'Europe/Berlin',
        'America/New_York',
        'Pacific/Kiritimati',
      ],
    },
  },
  render: args => (
    <UiCanvas>
      <Example {...args} />
    </UiCanvas>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>
export const CalendarPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls('mode', 'required', 'locale', 'timeZone'),
}
export const CalendarVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <VariantGrid
          columns={ru ? ['Одна дата', 'Диапазон'] : ['Single date', 'Range']}
          rows={[
            {
              cells: [
                <Example key="single" />,
                <UiLocaleProvider
                  key="range"
                  messages={{
                    monthNavigation: ru
                      ? 'Навигация по диапазону'
                      : 'Range navigation',
                  }}
                >
                  <Example mode="range" />
                </UiLocaleProvider>,
              ],
            },
          ]}
        />
      </UiCanvas>
    )
  },
}
export const CalendarRange: Story = {
  name: 'Range',
  parameters: noControls(),
  args: { mode: 'range' },
}
export const CalendarMonth: Story = {
  name: 'Month',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example monthControl timeZone="Pacific/Kiritimati" />
    </UiCanvas>
  ),
}
export const CalendarLocale: Story = {
  name: 'Locale',
  parameters: noControls(),
  render: function Locale() {
    const ru = useStoryLocale() === 'ru'
    const [month, setMonth] = useState('2026-09')
    const [day, setDay] = useState<string | null>('2026-09-15')
    const locales = ['ru-RU', 'en-US', 'en-GB']
    return (
      <UiCanvas>
        <VariantGrid
          columns={locales}
          rows={[
            {
              cells: locales.map(locale => (
                <UiLocaleProvider
                  key={locale}
                  messages={{
                    monthNavigation:
                      (ru ? 'Навигация ' : 'Navigation ') + locale,
                  }}
                >
                  <Calendar
                    mode="single"
                    locale={locale}
                    month={month}
                    onMonthChange={setMonth}
                    value={day}
                    onValueChange={setDay}
                  />
                </UiLocaleProvider>
              )),
            },
          ]}
        />
      </UiCanvas>
    )
  },
}

export const CalendarRequired: Story = {
  name: 'Required',
  parameters: noControls(),
  args: { required: true },
  play: async ({ canvasElement, globals }) => {
    if (globals?.renderOnly) return
    const selected = canvasElement.querySelector<HTMLElement>(
      '[aria-selected=true] button',
    )!
    await userEvent.click(selected)
    await expect(selected.closest('[role=gridcell]')).toHaveAttribute(
      'aria-selected',
      'true',
    )
    selected.blur()
  },
}
export const CalendarDateTooltips: Story = {
  name: 'Date tooltips',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example hints />
    </UiCanvas>
  ),
}
export const CalendarToday: Story = {
  name: 'Today',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example empty />
    </UiCanvas>
  ),
}
export const CalendarUnavailable: Story = {
  name: 'Unavailable',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example restriction="disabled" />
    </UiCanvas>
  ),
}
export const CalendarLoading: Story = {
  name: 'Loading',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example restriction="loading" />
    </UiCanvas>
  ),
}
