import { useId, useState } from 'react'
import { Package, Minus, Plus } from 'lucide-react'
import { IconButton, Field, FieldError } from '@quarelle/ui'
import type { Meta, StoryObj } from '@storybook/react'
import { useArgs } from 'storybook/preview-api'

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

const useQuantity = () =>
  useStoryLocale() === 'ru'
    ? {
        label: 'Количество',
        more: 'Увеличить количество',
        less: 'Уменьшить количество',
        hint: 'От 1 до 99',
        error: 'Введите число от 1 до 99 без дробной части.',
      }
    : {
        label: 'Quantity',
        more: 'Increase quantity',
        less: 'Decrease quantity',
        hint: '1 to 99',
        error: 'Enter a number from 1 to 99 without decimals.',
      }

const size = { width: 224, maxWidth: '100%' }
const stack = { display: 'grid', gap: 4, ...size }

interface FieldStoryArgs {
  value: string
  placeholder: string
  error: string
  disabled: boolean
  start: boolean
  end: boolean
  readOnly: boolean
}

function Quantity({
  value,
  placeholder,
  error,
  disabled,
  start,
  end,
  readOnly,
  onValue,
  compact,
  pattern,
}: Partial<FieldStoryArgs> & {
  onValue: (value: string) => void
  compact?: boolean
  pattern?: string
}) {
  const id = useId()
  const text = useQuantity()
  return (
    <div style={stack}>
      <Field
        aria-label={text.label}
        inputMode="numeric"
        required={!!pattern}
        pattern={pattern}
        placeholder={placeholder ?? (end ? undefined : text.hint)}
        start={start ? <Package size={16} aria-hidden /> : undefined}
        end={end ? <span style={storyCaption}>{text.hint}</span> : undefined}
        value={value}
        onChange={event => onValue(event.currentTarget.value)}
        disabled={disabled}
        readOnly={readOnly}
        invalid={!!error}
        aria-describedby={error ? id : undefined}
      />
      {error && (
        <FieldError id={id} role="alert" compact={compact}>
          {error}
        </FieldError>
      )}
    </div>
  )
}

function Validation({ compact = false }: { compact?: boolean }) {
  const [value, setValue] = useState('100')
  const text = useQuantity()
  return (
    <Quantity
      value={value}
      onValue={setValue}
      compact={compact}
      pattern="[1-9][0-9]?"
      error={/^[1-9]\d?$/.test(value) ? '' : text.error}
    />
  )
}

const meta = {
  title: 'Quarelle/UI Kit/Field',
  id: 'tessera-ui-field',
  args: {
    value: '',
    placeholder: '',
    error: '',
    start: false,
    end: false,
    readOnly: false,
    disabled: false,
  },
  argTypes: {
    value: { control: 'text' },
    placeholder: { control: 'text' },
    error: { control: 'text' },
    start: { control: 'boolean' },
    end: { control: 'boolean' },
    readOnly: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  render: function Playground(args) {
    const [, updateArgs] = useArgs()
    return (
      <UiCanvas>
        <Quantity
          {...args}
          placeholder={args.placeholder || undefined}
          onValue={value => updateArgs({ value })}
        />
      </UiCanvas>
    )
  },
} satisfies Meta<FieldStoryArgs>
export default meta
type Story = StoryObj<typeof meta>

export const FieldPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls(
    'value',
    'placeholder',
    'error',
    'start',
    'end',
    'readOnly',
    'disabled',
  ),
}

export const FieldVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants() {
    const text = useQuantity()
    return (
      <UiCanvas>
        <VariantGrid
          rows={[
            {
              label: 'Default',
              cells: [
                <Field
                  key="default"
                  aria-label={text.label}
                  defaultValue="12"
                  style={size}
                />,
              ],
            },
            { label: 'Invalid', cells: [<Validation key="invalid" />] },
            {
              label: 'Read only',
              cells: [
                <Field
                  key="readonly"
                  aria-label={text.label}
                  defaultValue="12"
                  readOnly
                  style={size}
                />,
              ],
            },
            {
              label: 'Disabled',
              cells: [
                <Field
                  key="disabled"
                  aria-label={text.label}
                  defaultValue="12"
                  disabled
                  style={size}
                />,
              ],
            },
          ]}
        />
      </UiCanvas>
    )
  },
}

export const FieldLabel: Story = {
  name: 'Label',
  parameters: noControls(),
  render: function Label() {
    const text = useQuantity()
    const id = useId()
    return (
      <UiCanvas>
        <div style={stack}>
          <label htmlFor={id} style={storyCaption}>
            {text.label}
          </label>
          <Field id={id} placeholder={text.hint} inputMode="numeric" />
        </div>
      </UiCanvas>
    )
  },
}

export const FieldComposition: Story = {
  name: 'Composition',
  parameters: noControls(),
  render: function Composition() {
    const [value, setValue] = useState('12')
    return (
      <UiCanvas>
        <Quantity value={value} onValue={setValue} start end />
      </UiCanvas>
    )
  },
}

export const FieldActions: Story = {
  name: 'Actions',
  parameters: noControls(),
  render: function Actions() {
    const text = useQuantity()
    const [value, setValue] = useState('12')
    const count = Number(value)
    const valid = /^[1-9]\d?$/.test(value)
    return (
      <UiCanvas>
        <div style={size}>
          <Field
            aria-label={text.label}
            inputMode="numeric"
            value={value}
            onChange={event => setValue(event.currentTarget.value)}
            end={
              <>
                <IconButton
                  label={text.less}
                  shape="square"
                  size="compact"
                  disabled={!valid || count <= 1}
                  onClick={() => setValue(String(count - 1))}
                >
                  <Minus />
                </IconButton>
                <IconButton
                  label={text.more}
                  shape="square"
                  size="compact"
                  disabled={!valid || count >= 99}
                  onClick={() => setValue(String(count + 1))}
                >
                  <Plus />
                </IconButton>
              </>
            }
          />
        </div>
      </UiCanvas>
    )
  },
}

export const FieldControlled: Story = {
  name: 'Controlled',
  parameters: noControls(),
  render: function Controlled() {
    const [value, setValue] = useState('12')
    const text = useQuantity()
    return (
      <UiCanvas>
        <div style={stack}>
          <Quantity value={value} onValue={setValue} />
          <output style={storyCaption}>
            {text.label}: {value}
          </output>
        </div>
      </UiCanvas>
    )
  },
}

function ReportName() {
  const ru = useStoryLocale() === 'ru'
  const id = useId()
  return (
    <div style={{ display: 'grid', gap: 4, overflowWrap: 'anywhere' }}>
      <label htmlFor={id} style={storyCaption}>
        {ru
          ? 'Название отчёта для публикации'
          : 'Title of the report for publication'}
      </label>
      <Field
        id={id}
        lang={ru ? 'ru' : 'en'}
        defaultValue={
          ru
            ? 'Сводный отчёт по поступлениям за первое полугодие'
            : 'Consolidated receipts report for the first half of the year'
        }
      />
    </div>
  )
}

export const FieldOverflow: Story = {
  name: 'Overflow',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <WidthComparison wide={480} limit={150}>
        <ReportName />
      </WidthComparison>
    </UiCanvas>
  ),
}
export const FieldInvalid: Story = {
  name: 'Invalid',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Validation />
    </UiCanvas>
  ),
}
export const FieldCompact: Story = {
  name: 'Compact error',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Validation compact />
    </UiCanvas>
  ),
}

function Locked({ disabled = false }: { disabled?: boolean }) {
  const text = useQuantity()
  return (
    <UiCanvas>
      <Field
        style={size}
        aria-label={text.label}
        defaultValue="12"
        readOnly={!disabled}
        disabled={disabled}
      />
    </UiCanvas>
  )
}

export const FieldReadOnly: Story = {
  name: 'Read only',
  parameters: noControls(),
  render: () => <Locked />,
}
export const FieldDisabled: Story = {
  name: 'Disabled',
  parameters: noControls(),
  render: () => <Locked disabled />,
}
