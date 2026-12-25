import { Form as UiForm, Button, TextField } from '@quarelle/ui'
import { WidthComparison } from './__mocks__/WidthComparison'
import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { expect, userEvent } from 'storybook/test'
import { Profile, useCopy } from './__mocks__/TextFieldExamples'
import styles from './__mocks__/TextFieldExamples.module.css'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { VariantGrid } from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useFieldPlayground } from './__mocks__/useFieldPlayground'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'

type Controls = {
  value: string
  required: boolean
  description: boolean
  showCount: boolean
  clearable: boolean
  minLength: number
  maxLength: number
  disabled: boolean
  readOnly: boolean
}
function PlaygroundExample({
  description,
  value,
  ...args
}: Controls &
  Pick<React.ComponentProps<typeof TextField>, 'onValueCommitted'>) {
  const copy = useCopy()
  const local = useFieldPlayground(value)
  const lang = useStoryLocale()
  return (
    <UiCanvas>
      <div className={styles.stack}>
        <TextField
          lang={lang}
          {...local}
          key={copy.initial}
          {...args}
          label={copy.label}
          placeholder={copy.placeholder}
          description={description ? copy.description : undefined}
        />
      </div>
    </UiCanvas>
  )
}

const meta = {
  title: 'Quarelle/UI Kit/TextField',
  id: 'tessera-ui-textfield',
  args: {
    value: '',
    required: false,
    description: false,
    minLength: 0,
    maxLength: 40,
    showCount: false,
    clearable: false,
    disabled: false,
    readOnly: false,
  },
  argTypes: {
    value: { control: 'text' },
    minLength: { control: { type: 'number', min: 0, step: 1 } },
    maxLength: { control: { type: 'number', min: 1, max: 100, step: 1 } },
  },
  render: function Playground(args) {
    const [, updateArgs] = useArgs()
    return (
      <PlaygroundExample
        {...args}
        onValueCommitted={value => updateArgs({ value })}
      />
    )
  },
} satisfies Meta<Controls>
export default meta
type Story = StoryObj<typeof meta>
export const TextFieldPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls(
    'value',
    'required',
    'description',
    'minLength',
    'maxLength',
    'showCount',
    'clearable',
    'readOnly',
    'disabled',
  ),
}
export const TextFieldVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants() {
    const c = useCopy()
    return (
      <UiCanvas>
        <VariantGrid
          key={c.initial}
          rows={[
            {
              label: c.normal,
              cells: [<Profile key="normal" label={c.label} />],
            },
            {
              label: c.invalid,
              cells: [
                <Profile
                  key="invalid"
                  label={c.label}
                  defaultValue={'@' + c.initial}
                />,
              ],
            },
            {
              label: c.readonly,
              cells: [
                <TextField
                  key="readOnly"
                  label={c.label}
                  defaultValue={c.initial}
                  readOnly
                />,
              ],
            },
            {
              label: c.disabled,
              cells: [
                <TextField
                  key="disabled"
                  label={c.label}
                  defaultValue={c.initial}
                  disabled
                />,
              ],
            },
          ]}
        />
      </UiCanvas>
    )
  },
}
function Result({ label, value }: { label: string; value: string }) {
  return (
    <output className={styles.result}>
      {label}
      <code>{JSON.stringify(value)}</code>
    </output>
  )
}
function Editor({ form }: { form: boolean }) {
  const c = useCopy()
  const lang = useStoryLocale()
  const [name, setName] = useState(c.initial)
  const [saved, save] = useState(c.initial)
  const [sent, setSent] = useState({ count: 0, value: '' })
  const editor = (
    <TextField
      lang={lang}
      name="profile"
      label={c.label}
      description={c.description}
      maxLength={40}
      clearable
      showCount
      required={form}
      value={name}
      onValueChange={setName}
      onValueCommitted={save}
      error={form && name.includes('@') ? c.error : undefined}
    />
  )
  const results = (
    <>
      <Result label={c.value} value={name} />
      <Result label={c.saved} value={saved} />
    </>
  )
  if (form)
    return (
      <UiForm
        className={styles.stack}
        onReset={() => {
          setName(c.initial)
          save(c.initial)
        }}
        onSubmit={event => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          const value = [data.get('profile'), data.get('email')].join(' · ')
          setSent(prev => ({ count: prev.count + 1, value }))
        }}
      >
        {editor}
        <TextField
          lang={lang}
          name="email"
          label={c.email}
          type="email"
          required
          autoComplete="email"
          defaultValue="name@example.com"
        />
        <div className={styles.actions}>
          <Button type="submit">{c.submit}</Button>
          <Button type="reset" variant="ghost">
            {c.reset}
          </Button>
        </div>
        {results}
        <output className={styles.result}>
          {c.sent}
          <code>
            {sent.count}
            {sent.count ? ' · ' + sent.value : ''}
          </code>
        </output>
      </UiForm>
    )
  return (
    <div className={styles.stack}>
      {editor}
      {results}
      <div className={styles.actions}>
        <Button
          onClick={() => {
            setName(c.other)
            save(c.other)
          }}
        >
          {c.restore}
        </Button>
      </div>
    </div>
  )
}
export const TextFieldComposition: Story = {
  name: 'Composition',
  parameters: noControls(),
  render: function CompositionExample() {
    const c = useCopy()
    const lang = useStoryLocale()
    return (
      <UiCanvas>
        <div className={styles.stack} key={lang}>
          <TextField
            lang={lang}
            label={c.label}
            start={<span aria-hidden="true">@</span>}
            defaultValue={c.initial}
            end={<span aria-hidden="true">.team</span>}
            clearable
          />
        </div>
      </UiCanvas>
    )
  },
}
export const TextFieldInputTypes: Story = {
  name: 'Input types',
  parameters: noControls(),
  render: function InputTypes() {
    const c = useCopy()
    const language = useStoryLocale()
    return (
      <UiCanvas>
        <div className={styles.stack} key={c.initial}>
          <TextField
            lang={language}
            label={c.label}
            autoComplete="nickname"
            defaultValue={c.initial}
          />
          <TextField
            lang={language}
            label={c.email}
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
          />
          <TextField
            lang={language}
            label={c.website}
            type="url"
            autoComplete="url"
            placeholder="https://example.com"
          />
          <TextField
            lang={language}
            label={c.phone}
            type="tel"
            autoComplete="tel"
          />
          <TextField
            lang={language}
            label={c.code}
            inputMode="numeric"
            autoComplete="postal-code"
            defaultValue="01234"
          />
          <TextField
            lang={language}
            label={c.password}
            type="password"
            autoComplete="new-password"
          />
        </div>
      </UiCanvas>
    )
  },
}
export const TextFieldCounter: Story = {
  name: 'Counter',
  parameters: noControls(),
  render: function Counter() {
    const c = useCopy()
    const language = useStoryLocale()
    const ru = language === 'ru'
    return (
      <UiCanvas>
        <div className={styles.stack} key={c.initial}>
          <TextField
            lang={language}
            label={ru ? 'Только лимит' : 'Limit only'}
            defaultValue={c.initial}
            maxLength={10}
          />
          <TextField
            lang={language}
            label={ru ? 'Только счётчик' : 'Count only'}
            defaultValue={c.initial}
            showCount
          />
          <TextField
            lang={language}
            label={ru ? 'Счётчик и лимит' : 'Count and limit'}
            defaultValue={c.initial}
            showCount
            maxLength={10}
          />
        </div>
      </UiCanvas>
    )
  },
}
export const TextFieldClearable: Story = {
  name: 'Clearable',
  parameters: noControls(),
  render: function ClearableExample() {
    const c = useCopy()
    const lang = useStoryLocale()
    return (
      <UiCanvas>
        <div className={styles.stack} key={lang}>
          <TextField
            lang={lang}
            label={c.label}
            defaultValue={c.initial}
            clearable
          />
        </div>
      </UiCanvas>
    )
  },
}
export const TextFieldEvents: Story = {
  name: 'Events',
  play: async ({ canvas, globals }) => {
    if (globals?.renderOnly) return
    const input = canvas.getByRole('textbox') as HTMLInputElement
    const initial = input.value
    await userEvent.click(
      canvas.getByRole('button', { name: /Очистить поле|Clear field/ }),
    )
    await expect(input).toHaveFocus()
    await expect(input).toHaveValue('')
    await userEvent.keyboard('{Escape}')
    await expect(input).toHaveValue(initial)
  },
  parameters: noControls(),
  render: function Events() {
    const lang = useStoryLocale()
    return (
      <UiCanvas>
        <Editor key={lang} form={false} />
      </UiCanvas>
    )
  },
}
export const TextFieldOverflow: Story = {
  name: 'Overflow',
  parameters: noControls(),
  render: function Overflow() {
    const c = useCopy()
    const language = useStoryLocale()
    return (
      <UiCanvas>
        <WidthComparison wide={480} limit={200}>
          <TextField
            lang={language}
            key={c.initial}
            label={
              language === 'ru'
                ? 'Полное имя участника встречи'
                : 'Full name of the meeting participant'
            }
            defaultValue={c.long}
            clearable
            showCount
            maxLength={60}
            description={c.description}
          />
        </WidthComparison>
      </UiCanvas>
    )
  },
}
export const TextFieldValidation: Story = {
  name: 'Validation',
  parameters: noControls(),
  render: function Validation() {
    const c = useCopy()
    const language = useStoryLocale()
    return (
      <UiCanvas>
        <div className={styles.stack} key={c.initial}>
          <TextField
            lang={language}
            label={c.email}
            type="email"
            required
            defaultValue="name@"
            description={c.contact}
          />
          <TextField
            lang={language}
            label={c.label}
            minLength={3}
            description={c.minimum}
            defaultValue={c.initial}
          />
        </div>
      </UiCanvas>
    )
  },
}
export const TextFieldForm: Story = {
  name: 'Form',
  parameters: noControls(),
  render: function Form() {
    const lang = useStoryLocale()
    return (
      <UiCanvas>
        <Editor key={lang} form />
      </UiCanvas>
    )
  },
}
export const TextFieldInvalid: Story = {
  name: 'Invalid',
  parameters: noControls(),
  render: function InvalidExample() {
    const c = useCopy()
    const lang = useStoryLocale()
    return (
      <UiCanvas>
        <div className={styles.stack} key={lang}>
          <Profile label={c.label} defaultValue={'@' + c.initial} />
        </div>
      </UiCanvas>
    )
  },
}
export const TextFieldReadOnly: Story = {
  name: 'Read only',
  parameters: noControls(),
  render: function ReadOnlyExample() {
    const c = useCopy()
    const lang = useStoryLocale()
    return (
      <UiCanvas>
        <div className={styles.stack} key={lang}>
          <TextField
            lang={lang}
            label={c.label}
            defaultValue={c.initial}
            readOnly
          />
        </div>
      </UiCanvas>
    )
  },
}
export const TextFieldDisabled: Story = {
  name: 'Disabled',
  parameters: noControls(),
  render: function DisabledExample() {
    const c = useCopy()
    const lang = useStoryLocale()
    return (
      <UiCanvas>
        <div className={styles.stack} key={lang}>
          <TextField
            lang={lang}
            label={c.label}
            defaultValue={c.initial}
            disabled
          />
        </div>
      </UiCanvas>
    )
  },
}
