import type { Meta, StoryObj } from '@storybook/react-vite'
import { type CSSProperties, useRef, useState } from 'react'
import { expect, fireEvent, waitFor } from 'storybook/test'

import {
  Checkbox,
  Combobox,
  DateField,
  DateRangeField,
  DateTimeField,
  DateTimeRangeField,
  DecimalField,
  NumberField,
  PhoneField,
  Select,
  TextArea,
  TextAreaPopover,
  TextField,
  TimeField,
} from '@quarelle/ui'
import { PortalContainerProvider } from '../../../libs/ui/theme/src/portalContainer'
import styles from './__mocks__/FieldOverflow.module.css'
import {
  useStoryGridLocale,
  useStoryLocale,
} from '../../../examples/storybook/shared/__mocks__/storyLocale'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { noControls } from '../../../examples/storybook/shared/__mocks__/controls'

function FieldsByType({ readOnly }: { readOnly: boolean }) {
  const lang = useStoryLocale()
  const locale = useStoryGridLocale()
  const ru = lang === 'ru'
  const [date, setDate] = useState<string | null>('2026-03-12')
  const [time, setTime] = useState('23:59')
  const [dateTime, setDateTime] = useState<string | null>('2026-03-12T14:30')
  const [range, setRange] = useState<{
    from: string | null
    to: string | null
  }>({ from: '2026-03-12', to: '2026-03-16' })
  const [timedRange, setTimedRange] = useState<typeof range>({
    from: '2026-03-12T14:30',
    to: '2026-03-16T18:00',
  })
  const [comboCity, setComboCity] = useState<string | null>('0')
  const [comboCities, setComboCities] = useState<string[]>(['0', '1', '2', '3'])
  const [selectedCity, setSelectedCity] = useState<string | null>('0')
  const [selectedCities, setSelectedCities] = useState<string[]>([
    '0',
    '1',
    '2',
    '3',
  ])
  const options = (
    ru
      ? ['Петропавловск-Камчатский', 'Москва', 'Казань', 'Омск', 'Тула']
      : ['Newcastle upon Tyne', 'London', 'Leeds', 'York', 'Bath']
  ).map((label, i) => ({ label, value: String(i) }))
  const title = ru
    ? 'Подтверждение бронирования переговорной комнаты'
    : 'Meeting room booking confirmation'
  return (
    <section className={styles.section}>
      <strong>{ru ? 'Дата и время' : 'Date and time'}</strong>
      <div className={styles.row}>
        <DateField
          label="DateField"
          locale={locale}
          value={date}
          onValueChange={setDate}
          readOnly={readOnly}
        />
        <TimeField
          label="TimeField"
          locale={locale}
          value={time}
          onValueChange={setTime}
          readOnly={readOnly}
        />
        <DateTimeField
          label="DateTimeField"
          locale={locale}
          value={dateTime}
          onValueChange={setDateTime}
          readOnly={readOnly}
        />
        <DateRangeField
          label="DateRangeField"
          locale={locale}
          value={range}
          onValueChange={setRange}
          readOnly={readOnly}
        />
        <DateTimeRangeField
          label="DateTimeRangeField"
          locale={locale}
          value={timedRange}
          onValueChange={setTimedRange}
          readOnly={readOnly}
        />
      </div>
      <strong>{ru ? 'Текст и числа' : 'Text and numbers'}</strong>
      <div className={styles.row}>
        <NumberField
          label="NumberField"
          lang={lang}
          defaultValue={123456789}
          format={{ style: 'unit', unit: 'kilogram' }}
        />
        <DecimalField
          label="DecimalField"
          lang={lang}
          defaultValue="123456789.50"
        />
        <PhoneField
          label="PhoneField"
          lang={lang}
          defaultCountry="GB"
          defaultValue="+442079460958"
        />
        <TextField
          key={lang}
          label="TextField"
          lang={lang}
          defaultValue={title}
          clearable
        />
      </div>
      <strong>{ru ? 'Выбор' : 'Selection'}</strong>
      <div className={styles.row}>
        <Select<string>
          label="Select"
          lang={lang}
          options={options}
          value={selectedCity}
          onValueChange={setSelectedCity}
        />
        <Combobox<string>
          label="Combobox"
          lang={lang}
          options={options}
          value={comboCity}
          onValueChange={setComboCity}
        />
        <Select<string>
          label="Select · multiple"
          lang={lang}
          multiple
          options={options}
          value={selectedCities}
          onValueChange={setSelectedCities}
        />
        <Combobox<string>
          label="Combobox · multiple"
          lang={lang}
          multiple
          options={options}
          value={comboCities}
          onValueChange={setComboCities}
        />
      </div>
    </section>
  )
}

function CompactNote({
  initial,
  readOnly,
}: {
  initial: string
  readOnly: boolean
}) {
  const lang = useStoryLocale()
  const ru = lang === 'ru'
  const [value, setValue] = useState(initial)
  return (
    <div data-testid="note-preview">
      <TextAreaPopover
        label={ru ? 'В поповере' : 'In a popover'}
        value={value}
        onValueChange={setValue}
        readOnly={readOnly}
        placeholder={ru ? 'Добавить комментарий' : 'Add a note'}
      />
    </div>
  )
}

function Notes({ readOnly }: { readOnly: boolean }) {
  const lang = useStoryLocale()
  const ru = lang === 'ru'
  const initial = ru
    ? 'Встреча в переговорной на третьем этаже.\nПодключите проектор и проверьте звук до начала встречи.\nДвое участников подключатся по видеосвязи.'
    : 'The meeting is in the third-floor conference room.\nConnect the projector and check the sound before the meeting.\nTwo participants will join by video.'
  return (
    <section className={styles.section}>
      <strong>TextArea</strong>
      <div className={styles.row} key={lang}>
        <TextArea
          lang={lang}
          label={ru ? '3 строки' : '3 rows'}
          defaultValue={initial}
          rows={3}
          readOnly={readOnly}
        />
        <TextArea
          lang={lang}
          label={ru ? 'От 3 до 6 строк' : '3 to 6 rows'}
          defaultValue={initial}
          autoSize={{ minRows: 3, maxRows: 6 }}
          readOnly={readOnly}
        />
        <CompactNote initial={initial} readOnly={readOnly} />
      </div>
    </section>
  )
}

function Comparison() {
  const [readOnly, setReadOnly] = useState(false)
  const ru = useStoryLocale() === 'ru'
  const [width, setWidth] = useState(240)
  const [font, setFont] = useState(13)
  const portal = useRef<HTMLDivElement>(null)
  return (
    <UiCanvas>
      <div
        className={styles.page}
        style={
          {
            '--sample-width': width + 'px',
            '--qrl-comp-field-font-size': font + 'px',
          } as CSSProperties
        }
      >
        <div className={styles.controls}>
          <label>
            {ru ? 'Ширина поля' : 'Field width'} <output>{width} px</output>
            <input
              type="range"
              min={100}
              max={480}
              value={width}
              onChange={e => setWidth(e.target.valueAsNumber)}
            />
          </label>
          <label>
            {ru ? 'Размер шрифта' : 'Font size'} <output>{font} px</output>
            <input
              type="range"
              min={12}
              max={20}
              value={font}
              onChange={e => setFont(e.target.valueAsNumber)}
            />
          </label>
          <Checkbox checked={readOnly} onCheckedChange={setReadOnly}>
            {ru
              ? 'Только чтение · TextArea, даты и время'
              : 'Read-only · TextArea, dates and times'}
          </Checkbox>
        </div>
        <PortalContainerProvider value={portal}>
          <Notes readOnly={readOnly} />
          <FieldsByType readOnly={readOnly} />
        </PortalContainerProvider>
        <div ref={portal} />
      </div>
    </UiCanvas>
  )
}

const meta = {
  title: 'Quarelle/Common/Overflow',
  id: 'tessera-common-overflow',
  parameters: noControls(),
  render: () => <Comparison />,
} satisfies Meta
export default meta
export const Fields: StoryObj<typeof meta> = {
  play: async ({ canvas, canvasElement }) => {
    const [width, font] = canvas.getAllByRole('slider')
    await expect(width).toHaveValue('240')
    await expect(font).toHaveValue('13')
    const field = canvas.getByRole('textbox', {
      name: 'TextField',
    }) as HTMLInputElement
    const initial = field.value
    const edited = initial + '!'
    await fireEvent.change(field, { target: { value: edited } })
    const years = canvasElement.querySelectorAll('[data-segment="year"]')
    await expect(years).toHaveLength(6)
    const resize = async (size: number, px: number) => {
      await fireEvent.change(width, { target: { value: String(size) } })
      await fireEvent.change(font, { target: { value: String(px) } })
      await waitFor(async () => {
        await expect(getComputedStyle(field).fontSize).toBe(px + 'px')
        await expect(getComputedStyle(years[0]!).fontSize).toBe(px + 'px')
        await expect(field.getBoundingClientRect().width).toBeLessThanOrEqual(
          size,
        )
        await expect(field).toHaveValue(edited)
      })
    }
    await resize(150, 20)
    const narrow = field.clientWidth
    await expect(field.scrollWidth).toBeGreaterThan(narrow)
    await resize(360, 12)
    await expect(field.clientWidth).toBeGreaterThan(narrow)
    await resize(240, 13)
    await fireEvent.change(field, { target: { value: initial } })
    const readOnly = canvas.getByRole('checkbox')
    await fireEvent.click(readOnly)
    await expect(
      canvasElement.querySelectorAll(
        '[data-segment="year"][aria-readonly="true"]',
      ),
    ).toHaveLength(6)
    await fireEvent.click(readOnly)
    const trigger = canvas.getByTestId('note-preview').querySelector('button')!
    const original = trigger.textContent
    await fireEvent.click(trigger)
    const dialog = await canvas.findByRole('dialog')
    const editor = dialog.querySelector('textarea')!
    await waitFor(() => expect(editor).toHaveFocus())
    await fireEvent.change(editor, { target: { value: 'Test' } })
    await fireEvent.keyDown(editor, { key: 'Escape' })
    await waitFor(() =>
      expect(trigger).toHaveAttribute('aria-expanded', 'false'),
    )
    await expect(trigger.textContent).toBe(original)
  },
}
