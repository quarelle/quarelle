import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { useArgs } from 'storybook/preview-api'
import { expect } from 'storybook/test'

import { Button, Form, Switch } from '@quarelle/ui'
import styles from './__mocks__/TextFieldExamples.module.css'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { WidthComparison } from './__mocks__/WidthComparison'
import {
  storyCaption,
  VariantGrid,
} from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'

const useCaption = () =>
  useStoryLocale() === 'ru' ? 'Показывать секунды' : 'Show seconds'
type Mode = 'editable' | 'disabled' | 'readOnly'
interface Args {
  checked: boolean
  mode: Mode
  withLabel: boolean
  label: string
}

function Option({
  checked,
  mode,
  withLabel,
  label,
  onChange,
}: Args & { onChange: (checked: boolean) => void }) {
  const fallback = useCaption()
  const text = label.trim() || fallback
  return (
    <Switch
      checked={checked}
      onCheckedChange={onChange}
      disabled={mode === 'disabled'}
      readOnly={mode === 'readOnly'}
      aria-label={withLabel ? undefined : text}
    >
      {withLabel ? text : undefined}
    </Switch>
  )
}

const meta = {
  title: 'Quarelle/UI Kit/Switch',
  id: 'tessera-ui-switch',
  args: { checked: false, mode: 'editable', withLabel: false, label: '' },
  argTypes: {
    checked: { control: 'boolean' },
    mode: {
      control: 'inline-radio',
      options: ['editable', 'disabled', 'readOnly'],
    },
    withLabel: { control: 'boolean' },
    label: { control: 'text', if: { arg: 'withLabel' } },
  },
  render: function Playground(args) {
    const [, updateArgs] = useArgs()
    return (
      <UiCanvas>
        <Option
          {...args}
          label={args.label ?? ''}
          onChange={checked => updateArgs({ checked })}
        />
      </UiCanvas>
    )
  },
} satisfies Meta<Args>

export default meta
type Story = StoryObj<typeof meta>
export const SwitchPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls('checked', 'mode', 'withLabel', 'label'),
}

function Sample({
  initial,
  mode,
  withLabel,
}: {
  initial: boolean
  mode: Mode
  withLabel: boolean
}) {
  const [checked, setChecked] = useState(initial)
  return (
    <Option
      checked={checked}
      onChange={setChecked}
      mode={mode}
      withLabel={withLabel}
      label=""
    />
  )
}

const switchModes: Mode[] = ['editable', 'disabled', 'readOnly']
export const SwitchVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants(_, { viewMode }) {
    const ru = useStoryLocale() === 'ru'
    const labels = ru
      ? ['Обычный', 'Недоступен', 'Только чтение']
      : ['Editable', 'Disabled', 'Read only']
    const states = ru ? ['Выкл.', 'Вкл.'] : ['Off', 'On']
    return (
      <UiCanvas>
        <VariantGrid
          columns={
            ru ? ['Без подписи', 'С подписью'] : ['Without label', 'With label']
          }
          rows={(viewMode === 'docs'
            ? switchModes.slice(0, 1)
            : switchModes
          ).flatMap((mode, i) =>
            states.map((state, j) => ({
              label: labels[i] + ' · ' + state,
              cells: [false, true].map(withLabel => (
                <Sample
                  key={String(withLabel)}
                  initial={j === 1}
                  mode={mode}
                  withLabel={withLabel}
                />
              )),
            })),
          )}
        />
      </UiCanvas>
    )
  },
  play: async ({ canvas, userEvent, globals }) => {
    if (globals.catalog !== true) return
    const controls = canvas.getAllByRole('switch')
    expect(controls).toHaveLength(12)
    for (let i = 0; i < controls.length; i += 2) {
      const plain = controls[i]!,
        labelled = controls[i + 1]!
      const label = labelled.parentElement!.querySelector('label')!
      expect(plain.parentElement?.querySelector('label')).toBeNull()
      expect(plain).toHaveAccessibleName(label.textContent!)
      expect(labelled).toHaveAccessibleName(label.textContent!)
      const initial = i % 4 === 2
      expect(plain).toHaveAttribute('aria-checked', String(initial))
      await userEvent.click(label)
      expect(plain).toHaveAttribute('aria-checked', String(initial))
      expect(labelled).toHaveAttribute(
        'aria-checked',
        String(i < 4 ? !initial : initial),
      )
    }
  },
}

export const SwitchLabel: Story = {
  name: 'Label',
  parameters: noControls(),
  render: function Label() {
    const ru = useStoryLocale() === 'ru'
    const [checked, setChecked] = useState(false)
    return (
      <UiCanvas>
        <WidthComparison limit={192}>
          <Switch checked={checked} onCheckedChange={setChecked}>
            {ru
              ? 'Показывать секунды во всех часовых поясах'
              : 'Show seconds in all time zones'}
          </Switch>
        </WidthComparison>
      </UiCanvas>
    )
  },
}

export const SwitchChecked: Story = {
  name: 'Checked',
  parameters: noControls(),
  render: function Checked() {
    const [seconds, setSeconds] = useState(true)
    return (
      <UiCanvas>
        <Switch checked={seconds} onCheckedChange={setSeconds}>
          {useCaption()}
        </Switch>
        <output
          style={{
            fontVariantNumeric: 'tabular-nums',
            ...storyCaption,
          }}
        >
          {seconds ? '14:35:08' : '14:35'}
        </output>
      </UiCanvas>
    )
  },
}

export const SwitchDisabled: Story = {
  name: 'Disabled',
  parameters: noControls(),
  render: function Disabled() {
    return (
      <UiCanvas>
        <Switch disabled defaultChecked>
          {useCaption()}
        </Switch>
      </UiCanvas>
    )
  },
}

export const SwitchForm: Story = {
  name: 'Form',
  parameters: noControls(),
  render: function SwitchFormExample() {
    const lang = useStoryLocale()
    const ru = lang === 'ru'
    const [sent, setSent] = useState(false)
    return (
      <UiCanvas>
        <Form
          lang={lang}
          className={styles.stack}
          onReset={() => setSent(false)}
          onSubmit={event => {
            event.preventDefault()
            setSent(true)
          }}
        >
          <Switch
            required
            name="notifications"
            onCheckedChange={() => setSent(false)}
          >
            {ru ? 'Включить уведомления' : 'Enable notifications'}
          </Switch>
          <div className={styles.actions}>
            <Button type="submit">{ru ? 'Отправить тест' : 'Send test'}</Button>
            <Button type="reset" variant="ghost">
              {ru ? 'Сбросить' : 'Reset'}
            </Button>
          </div>
          {sent && (
            <output className={styles.result}>
              {ru
                ? 'Тестовое уведомление отправлено'
                : 'Test notification sent'}
            </output>
          )}
        </Form>
      </UiCanvas>
    )
  },
}

export const SwitchReadOnly: Story = {
  name: 'Read only',
  parameters: noControls(),
  render: function ReadOnly() {
    return (
      <UiCanvas>
        <Switch readOnly defaultChecked>
          {useCaption()}
        </Switch>
      </UiCanvas>
    )
  },
}
