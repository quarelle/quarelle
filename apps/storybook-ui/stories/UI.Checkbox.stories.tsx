import { useId, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { useArgs } from 'storybook/preview-api'
import { expect } from 'storybook/test'

import { Checkbox, type CheckboxProps } from '@quarelle/ui'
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

const useReports = () =>
  useStoryLocale() === 'ru'
    ? {
        chart: 'Добавить график',
        added: 'График добавлен',
        omitted: 'Таблица не добавлена',
        table: 'Добавить таблицу',
        all: 'Добавить всё',
        yes: 'Включено',
        no: 'Выключено',
        mixed: 'Частично',
        hint: 'На графике будут данные за текущий месяц.',
        error: 'Для этого отчёта нужен график.',
        locked: 'Для графика пока нет данных.',
      }
    : {
        chart: 'Add chart',
        added: 'Chart added',
        omitted: 'Table not added',
        table: 'Add table',
        all: 'Add all',
        yes: 'Selected',
        no: 'Not selected',
        mixed: 'Some selected',
        hint: 'The chart will show data for this month.',
        error: 'This report requires a chart.',
        locked: 'No chart data is available yet.',
      }

const stack = { display: 'grid', gap: 12 }
type ExampleProps = CheckboxProps & { withLabel?: boolean }
function Report({
  label,
  withLabel = true,
  result,
  ...props
}: ExampleProps & { label: string; result?: string }) {
  const text = useReports()
  const value = props.indeterminate
    ? text.mixed
    : props.checked
      ? text.yes
      : text.no
  return (
    <Checkbox
      {...props}
      label={
        props.readOnly
          ? (result ?? label + ', ' + value)
          : withLabel
            ? undefined
            : label
      }
    >
      {withLabel ? (result ?? label) : undefined}
    </Checkbox>
  )
}

const editable = { if: { arg: 'readOnly', truthy: false } } as const
const meta = {
  title: 'Quarelle/UI Kit/Checkbox',
  id: 'tessera-ui-checkbox',
  component: Checkbox,
  args: {
    checked: false,
    indeterminate: false,
    readOnly: false,
    disabled: false,
    invalid: false,
    withLabel: false,
    label: '',
    tooltip: '',
  },
  argTypes: {
    checked: {
      control: 'boolean',
      if: { arg: 'indeterminate', truthy: false },
    },
    indeterminate: { control: 'boolean' },
    readOnly: { control: 'boolean' },
    disabled: { control: 'boolean', ...editable },
    invalid: { control: 'boolean', ...editable },
    withLabel: { control: 'boolean' },
    label: { control: 'text', if: { arg: 'withLabel' } },
    tooltip: { control: 'text', ...editable },
  },
  render: function Playground(args) {
    const [, updateArgs] = useArgs()
    const text = useReports()
    return (
      <UiCanvas>
        <Report
          {...args}
          checked={args.checked ?? false}
          label={args.label || (args.indeterminate ? text.all : text.chart)}
          tooltip={args.tooltip || undefined}
          onCheckedChange={checked =>
            updateArgs({ checked, indeterminate: false, invalid: false })
          }
        />
      </UiCanvas>
    )
  },
} satisfies Meta<ExampleProps>

export default meta
type Story = StoryObj<typeof meta>
export const CheckboxPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls(
    'withLabel',
    'label',
    'checked',
    'indeterminate',
    'readOnly',
    'disabled',
    'invalid',
    'tooltip',
  ),
}

const modes = ['default', 'disabled', 'invalid', 'readOnly'] as const
function Sample({
  mode,
  initial,
  withLabel,
}: {
  mode: (typeof modes)[number]
  initial: number
  withLabel: boolean
}) {
  const text = useReports()
  const [value, setValue] = useState(initial)
  const [invalid, setInvalid] = useState(mode === 'invalid')
  return (
    <Report
      withLabel={withLabel}
      checked={value === 1}
      indeterminate={value === 2}
      label={text.chart}
      disabled={mode === 'disabled'}
      invalid={invalid}
      readOnly={mode === 'readOnly'}
      onCheckedChange={next => {
        setValue(Number(next))
        setInvalid(false)
      }}
    />
  )
}
export const CheckboxVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants(_, { viewMode }) {
    const ru = useStoryLocale() === 'ru'
    const columns = ru
      ? ['Без подписи', 'С подписью']
      : ['Without label', 'With label']
    const values = ru ? ['Нет', 'Да', 'Часть'] : ['No', 'Yes', 'Some']
    const labels = ru
      ? ['Обычный', 'Недоступен', 'Ошибка', 'Только чтение']
      : ['Editable', 'Disabled', 'Invalid', 'Read only']
    return (
      <UiCanvas>
        <VariantGrid
          columns={columns}
          rows={(viewMode === 'docs' ? modes.slice(0, 1) : modes).flatMap(
            (mode, i) =>
              values.map((value, j) => ({
                label: labels[i] + ' · ' + value,
                cells: [false, true].map(withLabel => (
                  <Sample
                    key={String(withLabel)}
                    mode={mode}
                    initial={j}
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
    const boxes = canvas.getAllByRole('checkbox')
    expect(boxes).toHaveLength(18)
    expect(canvas.getAllByRole('img')).toHaveLength(6)
    for (let i = 0; i < boxes.length; i += 2) {
      const plain = boxes[i]!,
        labelled = boxes[i + 1]!
      expect(plain.parentElement?.querySelector('label')).toBeNull()
      const label = labelled.parentElement!.querySelector('label')!
      expect(plain).toHaveAccessibleName(label.textContent!)
      expect(labelled).toHaveAccessibleName(label.textContent!)
      const initial = ['false', 'true', 'mixed'][(i / 2) % 3]!
      expect(plain).toHaveAttribute('aria-checked', initial)
      expect(labelled).toHaveAttribute('aria-checked', initial)
      await userEvent.click(label)
      expect(plain).toHaveAttribute('aria-checked', initial)
      const locked = i >= 6 && i < 12
      expect(labelled).toHaveAttribute(
        'aria-checked',
        locked ? initial : String(initial !== 'true'),
      )
    }
  },
}

export const CheckboxLabel: Story = {
  name: 'Label',
  parameters: noControls(),
  render: function Label() {
    const ru = useStoryLocale() === 'ru'
    const [checked, setChecked] = useState(false)
    return (
      <UiCanvas>
        <WidthComparison limit={192}>
          <Checkbox checked={checked} onCheckedChange={setChecked}>
            {ru
              ? 'Добавить в отчёт график за текущий месяц'
              : 'Include a chart for the current month in the report'}
          </Checkbox>
        </WidthComparison>
      </UiCanvas>
    )
  },
}

export const CheckboxStates: Story = {
  name: 'Partial selection',
  parameters: noControls(),
  render: function Selection() {
    const t = useReports()
    const [chart, setChart] = useState(true)
    const [table, setTable] = useState(false)
    return (
      <UiCanvas>
        <div style={stack}>
          <Report
            label={t.all}
            checked={chart && table}
            indeterminate={chart !== table}
            onCheckedChange={next => {
              setChart(next)
              setTable(next)
            }}
          />
          <div style={{ ...stack, paddingInlineStart: 24 }}>
            <Report
              label={t.chart}
              checked={chart}
              onCheckedChange={setChart}
            />
            <Report
              label={t.table}
              checked={table}
              onCheckedChange={setTable}
            />
          </div>
        </div>
      </UiCanvas>
    )
  },
  play: async ({ canvas, userEvent, globals }) => {
    if (globals.catalog !== true) return
    const [all, chart, table] = canvas.getAllByRole('checkbox')
    expect(all).toHaveAttribute('aria-checked', 'mixed')
    await userEvent.click(all!)
    expect(table).toBeChecked()
    await userEvent.keyboard(' ')
    expect(chart).not.toBeChecked()
    await userEvent.click(chart!)
    expect(all).toHaveAttribute('aria-checked', 'mixed')
  },
}

export const CheckboxReadOnly: Story = {
  name: 'Read only',
  parameters: noControls(),
  render: function ReadOnly() {
    const t = useReports()
    return (
      <UiCanvas>
        <div style={stack}>
          <Report readOnly checked label={t.chart} result={t.added} />
          <Report readOnly checked={false} label={t.table} result={t.omitted} />
        </div>
      </UiCanvas>
    )
  },
}

export const CheckboxDisabled: Story = {
  name: 'Disabled',
  parameters: noControls(),
  render: function Disabled() {
    const t = useReports(),
      id = useId()
    return (
      <UiCanvas>
        <div style={stack}>
          <Report
            disabled
            checked={false}
            label={t.chart}
            aria-describedby={id}
          />
          <small id={id}>{t.locked}</small>
        </div>
      </UiCanvas>
    )
  },
}
export const CheckboxInvalid: Story = {
  name: 'Invalid',
  parameters: noControls(),
  render: function Invalid() {
    const t = useReports(),
      id = useId()
    const [checked, setChecked] = useState(false)
    return (
      <UiCanvas>
        <div style={stack}>
          <Report
            checked={checked}
            label={t.chart}
            onCheckedChange={setChecked}
            invalid={!checked}
            aria-describedby={checked ? undefined : id}
          />
          {!checked && (
            <small
              id={id}
              style={{
                ...storyCaption,
                color: 'var(--qrl-comp-control-error-color)',
              }}
            >
              {t.error}
            </small>
          )}
        </div>
      </UiCanvas>
    )
  },
}
export const CheckboxTooltip: Story = {
  name: 'Tooltip',
  parameters: noControls(),
  render: function Hint() {
    const t = useReports()
    const [checked, setChecked] = useState(false)
    return (
      <UiCanvas>
        <Report
          checked={checked}
          label={t.chart}
          tooltip={t.hint}
          onCheckedChange={setChecked}
        />
      </UiCanvas>
    )
  },
}
