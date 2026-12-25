import { DateTimeRangeField } from '@quarelle/ui'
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
  type Args as BaseArgs,
  timedInitial as initial,
  Booking,
} from './__mocks__/RangeExample'
type Args = BaseArgs & { step: number }
const meta = {
  component: DateTimeRangeField,
  title: 'Quarelle/UI Kit/DateTimeRangeField',
  id: 'tessera-ui-datetimerangefield',
  args: {
    value: initial,
    step: 15,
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
      <Example timed {...args} />
    </UiCanvas>
  ),
} satisfies DemoMeta<Args>
export default meta
type Story = DemoStory<typeof meta>
export const DateTimeRangeFieldPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls(
    'value',
    'language',
    'step',
    'allowOpenRange',
    'readOnly',
    'disabled',
    'pending',
  ),
  render: function Playground(args) {
    const [, update] = useArgs()
    return (
      <UiCanvas>
        <Example timed {...args} commit={value => update({ value })} />
      </UiCanvas>
    )
  },
}
export const DateTimeRangeFieldVariants: Story = {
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
                timed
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
export const DateTimeRangeFieldEvents: Story = {
  name: 'Events',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example timed events />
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
export const DateTimeRangeFieldOpenRange: Story = {
  name: 'Open range',
  parameters: noControls(),
  args: { allowOpenRange: true, value: { from: null, to: '2026-03-18T11:30' } },
}
export const DateTimeRangeFieldOverflow: Story = {
  name: 'Overflow',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <WidthComparison wide={480} limit={280}>
        <Example timed longLabel width={480} />
      </WidthComparison>
    </UiCanvas>
  ),
}
export const DateTimeRangeFieldDateTooltips: Story = {
  name: 'Date tooltips',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example
        timed
        hints
        value={{ from: '2026-03-10T14:30', to: '2026-03-12T18:00' }}
      />
    </UiCanvas>
  ),
}
export const DateTimeRangeFieldEmpty: Story = {
  name: 'Empty',
  parameters: noControls(),
  args: { value: { from: null, to: null } },
}
export const DateTimeRangeFieldInvalid: Story = {
  name: 'Invalid',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example
        timed
        invalid
        value={{ from: '2026-03-30T14:30', to: '2026-04-02T18:00' }}
      />
    </UiCanvas>
  ),
}
export const DateTimeRangeFieldLoading: Story = {
  name: 'Loading',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example
        timed
        remote
        value={{ from: '2026-03-10T14:30', to: '2026-03-12T18:00' }}
      />
    </UiCanvas>
  ),
}
export const DateTimeRangeFieldPending: Story = {
  name: 'Pending',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <div className={styles.stack}>
        <Booking timed />
      </div>
    </UiCanvas>
  ),
}
export const DateTimeRangeFieldReadOnly: Story = {
  name: 'Read only',
  parameters: noControls(),
  args: { readOnly: true },
}
export const DateTimeRangeFieldDisabled: Story = {
  name: 'Disabled',
  parameters: noControls(),
  args: { disabled: true },
}
