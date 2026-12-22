import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { useArgs } from 'storybook/preview-api'
import { expect } from 'storybook/test'

import { Button, Form, RadioGroup } from '@quarelle/ui'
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

const formats = ['PDF', 'XLSX', 'CSV'] as const
type Format = (typeof formats)[number]
interface RadioStoryArgs {
  value: Format
  withLabel: boolean
  disabledXlsx: boolean
  mode: 'editable' | 'disabled' | 'readOnly'
}

function Formats({
  value,
  onChange,
  withLabel = true,
  disabledXlsx = false,
  mode = 'editable',
}: Partial<RadioStoryArgs> & {
  onChange?: (value: Format) => void
}) {
  const ru = useStoryLocale() === 'ru'
  return (
    <RadioGroup<Format>
      aria-label={ru ? 'Формат выгрузки' : 'Export format'}
      {...(onChange
        ? { value, onValueChange: onChange }
        : { defaultValue: value ?? 'PDF' })}
      disabled={mode === 'disabled'}
      readOnly={mode === 'readOnly'}
    >
      {Item =>
        formats.map(format => {
          const text = ru ? 'Сохранить в ' + format : 'Save as ' + format
          const locked = disabledXlsx && format === 'XLSX'
          return (
            <Item
              key={format}
              value={format}
              disabled={locked}
              aria-label={withLabel ? undefined : text}
            >
              {withLabel ? text : undefined}
            </Item>
          )
        })
      }
    </RadioGroup>
  )
}

const meta = {
  title: 'Quarelle/UI Kit/RadioGroup',
  id: 'tessera-ui-radio',
  args: {
    value: 'PDF',
    withLabel: false,
    disabledXlsx: false,
    mode: 'editable',
  },
  argTypes: {
    value: { control: 'inline-radio', options: formats },
    withLabel: { control: 'boolean' },
    disabledXlsx: { control: 'boolean' },
    mode: {
      control: 'inline-radio',
      options: ['editable', 'disabled', 'readOnly'],
    },
  },
  render: function Playground(args) {
    const [, updateArgs] = useArgs()
    return (
      <UiCanvas>
        <Formats {...args} onChange={value => updateArgs({ value })} />
      </UiCanvas>
    )
  },
} satisfies Meta<RadioStoryArgs>
export default meta
type Story = StoryObj<typeof meta>
export const RadioPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls('value', 'withLabel', 'disabledXlsx', 'mode'),
}

export const RadioVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants(_, { viewMode }) {
    const ru = useStoryLocale() === 'ru'
    const modes = [
      { label: ru ? 'Выбор' : 'Editable', props: {} },
      {
        label: ru ? 'Недоступен XLSX' : 'XLSX disabled',
        props: { disabledXlsx: true },
      },
      {
        label: ru ? 'Недоступна группа' : 'Group disabled',
        props: { mode: 'disabled' as const },
      },
      {
        label: ru ? 'Только чтение' : 'Read only',
        props: { mode: 'readOnly' as const },
      },
    ]
    return (
      <UiCanvas>
        <VariantGrid
          columns={
            ru ? ['Без подписи', 'С подписью'] : ['Without label', 'With label']
          }
          rows={(viewMode === 'docs' ? modes.slice(0, 1) : modes).map(
            ({ label, props }) => ({
              label,
              cells: [false, true].map(withLabel => (
                <Formats
                  key={String(withLabel)}
                  withLabel={withLabel}
                  {...props}
                />
              )),
            }),
          )}
        />
      </UiCanvas>
    )
  },
  play: async ({ canvas, userEvent, globals }) => {
    if (globals.catalog !== true) return
    const radios = canvas.getAllByRole('radio')
    expect(radios).toHaveLength(24)
    await userEvent.click(radios[1]!)
    expect(radios[1]).toBeChecked()
    expect(radios[3]).toBeChecked()
    await userEvent.click(radios.at(-2)!)
    expect(radios.at(-3)).toBeChecked()
  },
}

export const RadioLabel: Story = {
  name: 'Label',
  parameters: noControls(),
  render: function Label() {
    const ru = useStoryLocale() === 'ru'
    const [format, setFormat] = useState('PDF')
    return (
      <UiCanvas>
        <WidthComparison limit={192}>
          <RadioGroup
            aria-label={ru ? 'Формат выгрузки' : 'Export format'}
            value={format}
            onValueChange={setFormat}
          >
            <RadioGroup.Item value="PDF">
              {ru ? 'PDF для печати' : 'PDF for printing'}
            </RadioGroup.Item>
            <RadioGroup.Item value="XLSX">
              {ru
                ? 'XLSX с формулами и форматированием ячеек'
                : 'XLSX with formulas and cell formatting'}
            </RadioGroup.Item>
            <RadioGroup.Item value="CSV">
              {ru ? 'CSV для импорта' : 'CSV for import'}
            </RadioGroup.Item>
          </RadioGroup>
        </WidthComparison>
      </UiCanvas>
    )
  },
}

export const RadioControlled: Story = {
  name: 'Controlled',
  parameters: noControls(),
  render: function Controlled() {
    const [format, setFormat] = useState<Format>('PDF')
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <div style={{ display: 'grid', gap: 16 }}>
          <Formats value={format} onChange={setFormat} />
          <output style={storyCaption}>
            {ru ? 'Имя файла — ' : 'File name — '}
            {'report.' + format.toLowerCase()}
          </output>
        </div>
      </UiCanvas>
    )
  },
}

export const RadioForm: Story = {
  name: 'Form',
  parameters: noControls(),
  render: function FormatForm() {
    const lang = useStoryLocale()
    const ru = lang === 'ru'
    const [saved, setSaved] = useState('')
    return (
      <UiCanvas>
        <Form
          className={styles.stack}
          lang={lang}
          onReset={() => setSaved('')}
          onSubmit={event => {
            event.preventDefault()
            setSaved(String(new FormData(event.currentTarget).get('format')))
          }}
        >
          <RadioGroup
            required
            name="format"
            aria-label={ru ? 'Формат выгрузки' : 'Export format'}
            onValueChange={() => setSaved('')}
          >
            {formats.map(format => (
              <RadioGroup.Item key={format} value={format}>
                {format}
              </RadioGroup.Item>
            ))}
          </RadioGroup>
          <div className={styles.actions}>
            <Button type="submit">{ru ? 'Сохранить' : 'Save'}</Button>
            <Button type="reset" variant="ghost">
              {ru ? 'Сбросить' : 'Reset'}
            </Button>
          </div>
          {saved && (
            <output className={styles.result}>
              {ru ? 'Формат сохранён' : 'Format saved'} <strong>{saved}</strong>
            </output>
          )}
        </Form>
      </UiCanvas>
    )
  },
}

export const RadioTypedValues: Story = {
  name: 'Typed values',
  parameters: noControls(),
  render: function TypedValues() {
    const ru = useStoryLocale() === 'ru'
    const [selected, setSelected] = useState(1)
    const [sent, setSent] = useState<string>()
    return (
      <UiCanvas>
        <Form
          className={styles.stack}
          onSubmit={event => {
            event.preventDefault()
            const value = new FormData(event.currentTarget).get('format')
            setSent(JSON.stringify(value))
          }}
        >
          <RadioGroup<number>
            aria-label={ru ? 'Формат выгрузки' : 'Export format'}
            name="format"
            value={selected}
            onValueChange={next => {
              setSelected(next)
              setSent(undefined)
            }}
            getFormValue={id => 'format-' + id}
          >
            {Item => (
              <>
                <Item value={1}>PDF</Item>
                <Item value={2}>XLSX</Item>
              </>
            )}
          </RadioGroup>
          <div className={styles.actions}>
            <Button type="submit">{ru ? 'Отправить' : 'Submit'}</Button>
          </div>
          <output className={styles.result}>
            <span>value = {JSON.stringify(selected)}</span>
            {sent && <span>FormData = {sent}</span>}
          </output>
        </Form>
      </UiCanvas>
    )
  },
}

export const RadioDisabledGroup: Story = {
  name: 'Disabled group',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Formats mode="disabled" />
    </UiCanvas>
  ),
}

export const RadioReadOnly: Story = {
  name: 'Read only',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Formats mode="readOnly" />
    </UiCanvas>
  ),
}

export const RadioDisabled: Story = {
  name: 'Disabled option',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Formats disabledXlsx />
    </UiCanvas>
  ),
  play: async ({ canvas, userEvent, globals }) => {
    if (globals.catalog !== true) return
    const [first, second, third] = canvas.getAllByRole('radio')
    await userEvent.click(first!)
    await userEvent.keyboard('{ArrowDown}')
    expect(second).not.toBeChecked()
    expect(third).toBeChecked()
    expect(third).toHaveFocus()
  },
}
