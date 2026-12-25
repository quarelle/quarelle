import { Form as UiForm, Button, TextArea, TextAreaPopover } from '@quarelle/ui'
import { WidthComparison } from './__mocks__/WidthComparison'
import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { expect, userEvent } from 'storybook/test'
import { useFieldPlayground } from './__mocks__/useFieldPlayground'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { VariantGrid } from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'
import styles from './__mocks__/TextFieldExamples.module.css'

function useCopy() {
  const lang = useStoryLocale()
  const ru = lang === 'ru'
  return {
    lang,
    label: ru ? 'О себе' : 'About me',
    longLabel: ru
      ? 'Информация для других участников'
      : 'Information for other participants',
    description: ru
      ? 'Этот текст увидят другие участники.'
      : 'Other members will see this text.',
    initial: ru ? 'Проектирую интерфейсы.' : 'I design interfaces.',
    bio: ru
      ? 'Проектирую интерфейсы.\nПомогаю командам создавать дизайн-системы.\nПишу о типографике.\nВ свободное время фотографирую город.'
      : 'I design interfaces.\nI help teams build design systems.\nI write about typography.\nIn my free time I photograph the city.',
    fixed: ru ? 'Три строки' : 'Three rows',
    auto: ru ? 'От трёх до восьми строк' : 'Three to eight rows',
    normal: ru ? 'Обычное' : 'Default',
    readonly: ru ? 'Только чтение' : 'Read only',
    disabled: ru ? 'Недоступно' : 'Disabled',
    saved: ru ? 'Подтверждено' : 'Committed',
    reset: ru ? 'Сбросить' : 'Reset',
    submit: ru ? 'Сохранить' : 'Save',
    sent: ru ? 'Отправлено' : 'Submitted',
  }
}
type Controls = {
  value: string
  minRows: number
  maxRows: number
  rows: number
  autoSize: boolean
  showCount: boolean
  maxLength: number
  required: boolean
  readOnly: boolean
  disabled: boolean
}
function PlaygroundExample({
  value,
  commit,
  rows,
  autoSize,
  minRows,
  maxRows,
  ...args
}: Controls & { commit: (value: string) => void }) {
  const c = useCopy()
  const local = useFieldPlayground(value)
  return (
    <UiCanvas>
      <div className={styles.stack}>
        <TextArea
          {...args}
          {...local}
          {...(autoSize ? { autoSize: { minRows, maxRows } } : { rows })}
          lang={c.lang}
          label={c.label}
          onValueCommitted={commit}
        />
      </div>
    </UiCanvas>
  )
}
const meta = {
  title: 'Quarelle/UI Kit/TextArea',
  id: 'tessera-ui-textarea',
  args: {
    value: '',
    minRows: 3,
    maxRows: 8,
    rows: 3,
    autoSize: false,
    showCount: false,
    maxLength: 240,
    required: false,
    readOnly: false,
    disabled: false,
  },
  argTypes: {
    value: { control: 'text' },
    minRows: {
      control: { type: 'number', min: 1, step: 1 },
      if: { arg: 'autoSize', eq: true },
    },
    maxRows: {
      control: { type: 'number', min: 1, step: 1 },
      if: { arg: 'autoSize', eq: true },
    },
    rows: {
      control: { type: 'number', min: 1, max: 12 },
      if: { arg: 'autoSize', eq: false },
    },
    maxLength: { control: { type: 'number', min: 1 } },
  },
  render: function Playground(args) {
    const [, updateArgs] = useArgs()
    return (
      <PlaygroundExample {...args} commit={value => updateArgs({ value })} />
    )
  },
} satisfies Meta<Controls>
export default meta
type Story = StoryObj<typeof meta>
export const TextAreaPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls(
    'value',
    'rows',
    'minRows',
    'maxRows',
    'autoSize',
    'showCount',
    'maxLength',
    'required',
    'readOnly',
    'disabled',
  ),
}
export const TextAreaVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants() {
    const c = useCopy()
    return (
      <UiCanvas>
        <VariantGrid
          key={c.lang}
          rows={[
            { label: c.normal },
            { label: c.readonly, readOnly: true },
            { label: c.disabled, disabled: true },
          ].map(({ label, ...state }) => ({
            label,
            cells: [
              <div key={label} className={styles.stack}>
                <TextArea
                  label={c.label}
                  lang={c.lang}
                  defaultValue={c.initial}
                  {...state}
                />
              </div>,
            ],
          }))}
        />
      </UiCanvas>
    )
  },
}
function Compare() {
  const c = useCopy()
  const [value, setValue] = useState(c.bio)
  const shared = { lang: c.lang, value, onValueChange: setValue }
  return (
    <div className={styles.pair}>
      <div className={styles.stack}>
        <TextArea {...shared} label={c.fixed} />
      </div>
      <div className={styles.stack}>
        <TextArea
          {...shared}
          label={c.auto}
          autoSize={{ minRows: 3, maxRows: 8 }}
        />
      </div>
    </div>
  )
}
export const TextAreaAutoSize: Story = {
  name: 'Auto size',
  parameters: noControls(),
  render: function AutoSize() {
    const lang = useStoryLocale()
    return (
      <UiCanvas>
        <Compare key={lang} />
      </UiCanvas>
    )
  },
}
function Editor() {
  const c = useCopy()
  const [value, setValue] = useState(c.initial)
  const [saved, save] = useState(c.initial)
  return (
    <div className={styles.stack}>
      <TextArea
        label={c.label}
        lang={c.lang}
        value={value}
        onValueChange={setValue}
        onValueCommitted={save}
      />
      <TextArea label={c.saved} lang={c.lang} value={saved} readOnly />
    </div>
  )
}
export const TextAreaEvents: Story = {
  name: 'Events',
  play: async ({ canvas, globals }) => {
    if (globals?.renderOnly) return
    const [area, confirmed] = canvas.getAllByRole(
      'textbox',
    ) as HTMLTextAreaElement[]
    const initial = area!.value
    await userEvent.click(area!)
    await userEvent.keyboard('{End}{Enter}')
    await expect(area).toHaveValue(initial + '\n')
    await expect(confirmed).toHaveValue(initial)
    await userEvent.keyboard('{Escape}')
    await expect(area).toHaveValue(initial)
  },
  parameters: noControls(),
  render: function Events() {
    const lang = useStoryLocale()
    return (
      <UiCanvas>
        <Editor key={lang} />
      </UiCanvas>
    )
  },
}
export const TextAreaCounter: Story = {
  name: 'Counter',
  parameters: noControls(),
  render: function CounterExample() {
    const c = useCopy()
    return (
      <UiCanvas>
        <div className={styles.stack} key={c.lang}>
          <TextArea
            label={c.label}
            lang={c.lang}
            defaultValue={c.initial}
            showCount
            maxLength={60}
          />
        </div>
      </UiCanvas>
    )
  },
}
export const TextAreaOverflow: Story = {
  name: 'Overflow',
  parameters: noControls(),
  render: function Overflow() {
    const c = useCopy()
    return (
      <UiCanvas>
        <WidthComparison wide={480} limit={200}>
          <TextArea
            key={c.lang}
            lang={c.lang}
            label={c.longLabel}
            defaultValue={c.bio}
            maxLength={240}
            showCount
          />
        </WidthComparison>
      </UiCanvas>
    )
  },
}
function CompactBio() {
  const c = useCopy()
  const [value, setValue] = useState(c.bio)
  const [saved, setSaved] = useState(c.bio)
  return (
    <div style={{ width: '100%' }} className={styles.stack}>
      <WidthComparison wide={480} limit={150}>
        <TextAreaPopover
          label={c.longLabel}
          value={value}
          onValueChange={setValue}
          onValueCommitted={setSaved}
          width={360}
          maxHeight={260}
          rows={6}
        />
      </WidthComparison>
      <TextArea label={c.saved} value={saved} readOnly />
    </div>
  )
}
export const TextAreaPopoverEditor: Story = {
  name: 'Popover',
  parameters: noControls(),
  render: function Preview() {
    const lang = useStoryLocale()
    return (
      <UiCanvas>
        <CompactBio key={lang} />
      </UiCanvas>
    )
  },
}
function Profile() {
  const c = useCopy()
  const [sent, setSent] = useState('')
  return (
    <UiForm
      className={styles.stack}
      onSubmit={event => {
        event.preventDefault()
        setSent(String(new FormData(event.currentTarget).get('bio')))
      }}
      onReset={() => setSent('')}
    >
      <TextArea
        label={c.label}
        name="bio"
        lang={c.lang}
        required
        maxLength={240}
        minLength={5}
        showCount
        description={c.description}
        defaultValue={c.initial}
      />
      <div className={styles.actions}>
        <Button type="submit">{c.submit}</Button>
        <Button type="reset" variant="ghost">
          {c.reset}
        </Button>
      </div>
      <output className={styles.result}>
        {c.sent}
        <code style={{ whiteSpace: 'pre-wrap' }}>{sent || '—'}</code>
      </output>
    </UiForm>
  )
}
export const TextAreaForm: Story = {
  name: 'Form',
  parameters: noControls(),
  render: function Form() {
    const lang = useStoryLocale()
    return (
      <UiCanvas>
        <Profile key={lang} />
      </UiCanvas>
    )
  },
}

function Bio() {
  const c = useCopy()
  const [value, setValue] = useState(c.initial + ' https://example.com')
  const issue =
    c.lang === 'ru'
      ? 'Уберите ссылку из описания.'
      : 'Remove the link from your bio.'
  return (
    <div className={styles.stack}>
      <TextArea
        label={c.label}
        lang={c.lang}
        description={c.description}
        value={value}
        onValueChange={setValue}
        error={/https?:\/\//i.test(value) ? issue : undefined}
      />
    </div>
  )
}
export const TextAreaInvalid: Story = {
  name: 'Invalid',
  parameters: noControls(),
  render: function InvalidExample() {
    const lang = useStoryLocale()
    return (
      <UiCanvas>
        <Bio key={lang} />
      </UiCanvas>
    )
  },
}
export const TextAreaReadOnly: Story = {
  name: 'Read only',
  parameters: noControls(),
  render: function ReadOnlyExample() {
    const c = useCopy()
    return (
      <UiCanvas>
        <div className={styles.stack} key={c.lang}>
          <TextArea label={c.label} lang={c.lang} value={c.bio} readOnly />
          <TextAreaPopover
            label={
              c.lang === 'ru' ? 'О себе в поповере' : 'About me in a popover'
            }
            value={c.bio}
            readOnly
          />
        </div>
      </UiCanvas>
    )
  },
}
export const TextAreaDisabled: Story = {
  name: 'Disabled',
  parameters: noControls(),
  render: function DisabledExample() {
    const c = useCopy()
    return (
      <UiCanvas>
        <div className={styles.stack} key={c.lang}>
          <TextArea
            label={c.label}
            lang={c.lang}
            defaultValue={c.initial}
            disabled
          />
        </div>
      </UiCanvas>
    )
  },
}
