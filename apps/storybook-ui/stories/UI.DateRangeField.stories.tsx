import { DateRangeField } from '@quarelle/ui'
import { WidthComparison } from './__mocks__/WidthComparison'
import type {
  DemoMeta,
  DemoStory,
} from '../../../examples/storybook/shared/demoMeta'
import { useArgs } from 'storybook/preview-api'
import { expect, userEvent } from 'storybook/test'

import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { VariantGrid } from '../../../examples/storybook/shared/__mocks__/VariantGrid'

import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'
import styles from './__mocks__/TextFieldExamples.module.css'

import {
  RangeExample as Example,
  type Args,
  initial,
  Booking,
} from './__mocks__/RangeExample'
const meta = {
  component: DateRangeField,
  title: 'Quarelle/UI Kit/DateRangeField',
  id: 'tessera-ui-daterangefield',
  args: {
    value: initial,
    allowOpenRange: false,
    readOnly: false,
    disabled: false,
    pending: false,
  },
  argTypes: {
    value: { control: 'object' },
    language: { control: 'select', options: ['ru-RU', 'en-US', 'de-DE'] },
  },
  render: args => (
    <UiCanvas>
      <Example {...args} />
    </UiCanvas>
  ),
} satisfies DemoMeta<Args>
export default meta
type Story = DemoStory<typeof meta>
export const DateRangeFieldPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls(
    'value',
    'language',
    'allowOpenRange',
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
export const DateRangeFieldVariants: Story = {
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
                width={280}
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
export const DateRangeFieldEvents: Story = {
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
export const DateRangeFieldOpenRange: Story = {
  name: 'Open range',
  parameters: noControls(),
  args: { allowOpenRange: true, value: { from: null, to: '2026-03-18' } },
}
export const DateRangeFieldOverflow: Story = {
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
export const DateRangeFieldDateTooltips: Story = {
  name: 'Date tooltips',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example hints value={{ from: '2026-03-10', to: '2026-03-12' }} />
    </UiCanvas>
  ),
}
export const DateRangeFieldEmpty: Story = {
  name: 'Empty',
  parameters: noControls(),
  args: { value: { from: null, to: null } },
}
export const DateRangeFieldInvalid: Story = {
  name: 'Invalid',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example invalid value={{ from: '2026-03-30', to: '2026-04-02' }} />
    </UiCanvas>
  ),
}
export const DateRangeFieldLoading: Story = {
  name: 'Loading',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example remote value={{ from: '2026-03-10', to: '2026-03-12' }} />
    </UiCanvas>
  ),
}
export const DateRangeFieldPending: Story = {
  name: 'Pending',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <div className={styles.stack}>
        <Booking />
      </div>
    </UiCanvas>
  ),
}
export const DateRangeFieldReadOnly: Story = {
  name: 'Read only',
  parameters: noControls(),
  args: { readOnly: true },
}
export const DateRangeFieldDisabled: Story = {
  name: 'Disabled',
  parameters: noControls(),
  args: { disabled: true },
}
