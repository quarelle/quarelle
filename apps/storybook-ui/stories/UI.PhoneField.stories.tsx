import { Form as UiForm, Button, PhoneField } from '@quarelle/ui'
import { WidthComparison } from './__mocks__/WidthComparison'
import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent } from 'storybook/test'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { VariantGrid } from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'
import styles from './__mocks__/TextFieldExamples.module.css'

function usePhone() {
  const lang = useStoryLocale()
  return { lang, label: lang === 'ru' ? 'Телефон' : 'Phone' }
}
const initial = '02079460958'
const local = { defaultCountry: 'GB', defaultValue: initial }
type Controls = {
  defaultCountry: string
  defaultValue: string
  disabled: boolean
  readOnly: boolean
  required: boolean
  clearable: boolean
}
const meta = {
  title: 'Quarelle/UI Kit/PhoneField',
  id: 'tessera-ui-phonefield',
  args: {
    ...local,
    disabled: false,
    readOnly: false,
    required: false,
    clearable: true,
  },
  render: function Playground(args) {
    const phone = usePhone()
    return (
      <UiCanvas>
        <div className={styles.stack}>
          <PhoneField
            key={JSON.stringify([args.defaultValue, args.defaultCountry])}
            {...phone}
            {...args}
          />
        </div>
      </UiCanvas>
    )
  },
} satisfies Meta<Controls>
export default meta
type Story = StoryObj<typeof meta>
export const PhoneFieldPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls(
    'defaultCountry',
    'defaultValue',
    'required',
    'disabled',
    'readOnly',
    'clearable',
  ),
}
export const PhoneFieldVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants() {
    const phone = usePhone()
    const ru = phone.lang === 'ru'
    return (
      <UiCanvas>
        <VariantGrid
          rows={[
            { title: ru ? 'Обычное' : 'Default' },
            { title: ru ? 'Только чтение' : 'Read only', readOnly: true },
            { title: ru ? 'Недоступно' : 'Disabled', disabled: true },
            {
              title: ru ? 'Ошибка' : 'Error',
              error: ru
                ? 'Номер уже привязан к другому профилю'
                : 'Number linked to another profile',
            },
          ].map(({ title, ...props }) => ({
            label: title,
            cells: [
              <div key={title} className={styles.stack}>
                <PhoneField {...phone} {...local} {...props} />
              </div>,
            ],
          }))}
        />
      </UiCanvas>
    )
  },
}
export const PhoneFieldCountry: Story = {
  name: 'Country',
  parameters: noControls(),
  render: function Country() {
    const phone = usePhone()
    return (
      <UiCanvas>
        <div className={styles.stack}>
          <PhoneField
            {...phone}
            description={
              phone.lang === 'ru'
                ? 'При вводе +1 поле сначала показывает США. Добавьте 416, и флаг сменится на канадский. Страну можно выбрать вручную.'
                : 'Type +1 to see the US flag, then add 416 to switch to Canada. You can also choose a country manually.'
            }
          />
        </div>
      </UiCanvas>
    )
  },
}
export const PhoneFieldPaste: Story = {
  name: 'Paste',
  parameters: noControls(),
  render: function Paste() {
    const phone = usePhone()
    return (
      <UiCanvas>
        <div className={styles.stack}>
          <PhoneField
            {...phone}
            {...local}
            description={
              phone.lang === 'ru'
                ? 'Вставьте +1 (202) 555-0123 или +1 (202) 555-0123 доб. 7.'
                : 'Paste +1 (202) 555-0123 or +1 (202) 555-0123 ext. 7.'
            }
          />
        </div>
      </UiCanvas>
    )
  },
}
export const PhoneFieldEvents: Story = {
  name: 'Events',
  play: async ({ canvas, globals }) => {
    if (globals?.renderOnly) return
    const input = canvas.getByRole('textbox') as HTMLInputElement
    const initial = input.value
    await userEvent.click(input)
    await userEvent.keyboard('{End}{Backspace}')
    await expect(input.value).not.toBe(initial)
    await userEvent.keyboard('{Escape}')
    await expect(input).toHaveValue(initial)
    input.blur()
  },
  parameters: noControls(),
  render: function Events() {
    const phone = usePhone()
    const ru = phone.lang === 'ru'
    const [edit, setEdit] = useState<{ value: string; country?: string }>({
      value: '+442079460958',
      country: 'GB',
    })
    const [saved, setSaved] = useState('+442079460958')
    return (
      <UiCanvas>
        <div className={styles.stack}>
          <PhoneField
            {...phone}
            {...edit}
            description={
              ru
                ? 'Измените номер и нажмите Enter или выйдите из поля. Escape отменяет правку.'
                : 'Edit the number and press Enter or leave the field. Escape reverts the edit.'
            }
            onValueChange={(value, country) => setEdit({ value, country })}
            onValueCommitted={setSaved}
          />
          <div className={styles.result}>
            {ru ? 'Ввод' : 'Input'}
            <code>
              {edit.country} {edit.value || '—'}
            </code>
          </div>
          <div className={styles.result}>
            {ru ? 'Подтверждено' : 'Committed'}
            <code>{saved || '—'}</code>
          </div>
        </div>
      </UiCanvas>
    )
  },
}
export const PhoneFieldClear: Story = {
  name: 'Clear',
  parameters: noControls(),
  render: function Clear() {
    const phone = usePhone()
    return (
      <UiCanvas>
        <div className={styles.stack}>
          <PhoneField {...phone} {...local} />
        </div>
      </UiCanvas>
    )
  },
}
export const PhoneFieldOverflow: Story = {
  name: 'Overflow',
  parameters: noControls(),
  render: function Overflow() {
    const phone = usePhone()
    return (
      <UiCanvas>
        <WidthComparison wide={480} limit={160}>
          <PhoneField
            lang={phone.lang}
            label={
              phone.lang === 'ru'
                ? 'Телефон для подтверждения записи'
                : 'Phone number for booking confirmation'
            }
            defaultValue="+442079460958"
          />
        </WidthComparison>
      </UiCanvas>
    )
  },
}
export const PhoneFieldForm: Story = {
  name: 'Form',
  parameters: noControls(),
  render: function Form() {
    const phone = usePhone()
    const ru = phone.lang === 'ru'
    const [sent, setSent] = useState('')
    return (
      <UiCanvas>
        <UiForm
          className={styles.stack}
          onSubmit={e => {
            e.preventDefault()
            setSent(String(new FormData(e.currentTarget).get('phone')))
          }}
          onReset={() => setSent('')}
        >
          <PhoneField {...phone} {...local} required name="phone" />
          <div className={styles.actions}>
            <Button type="submit">{ru ? 'Сохранить' : 'Save'}</Button>
            <Button type="reset" variant="ghost">
              {ru ? 'Сбросить' : 'Reset'}
            </Button>
          </div>
          <div className={styles.result}>
            {ru ? 'Отправлено' : 'Submitted'}
            <code>{sent || '—'}</code>
          </div>
        </UiForm>
      </UiCanvas>
    )
  },
}

function PhoneState({ mode }: { mode: 'invalid' | 'readOnly' | 'disabled' }) {
  const phone = usePhone()
  const ru = phone.lang === 'ru'
  const [taken, setTaken] = useState(true)
  return (
    <UiCanvas>
      <div className={styles.stack}>
        <PhoneField
          {...phone}
          {...local}
          onValueChange={raw => setTaken(raw === '+442079460958')}
          error={
            mode === 'invalid' && taken
              ? ru
                ? 'Номер уже привязан к другому профилю'
                : 'Number linked to another profile'
              : undefined
          }
          readOnly={mode === 'readOnly'}
          disabled={mode === 'disabled'}
        />
      </div>
    </UiCanvas>
  )
}
export const PhoneFieldInvalid: Story = {
  name: 'Invalid',
  parameters: noControls(),
  render: () => <PhoneState mode="invalid" />,
}
export const PhoneFieldReadOnly: Story = {
  name: 'Read only',
  parameters: noControls(),
  render: () => <PhoneState mode="readOnly" />,
}
export const PhoneFieldDisabled: Story = {
  name: 'Disabled',
  parameters: noControls(),
  render: () => <PhoneState mode="disabled" />,
}
