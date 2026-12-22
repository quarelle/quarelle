import type { Meta, StoryObj } from '@storybook/react-vite'
import { Spinner, type SpinnerProps } from '@quarelle/ui'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import {
  VariantGrid,
  storyCaption,
} from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { WidthComparison } from './__mocks__/WidthComparison'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'

const meta = {
  title: 'Quarelle/UI Kit/Spinner',
  id: 'tessera-ui-spinner',
  component: Spinner,
  args: { size: 16 },
  argTypes: {
    size: { control: { type: 'number', min: 8 } },
    label: { control: 'text' },
  },
  render: (args: SpinnerProps) => (
    <UiCanvas>
      <Spinner {...args} />
    </UiCanvas>
  ),
} satisfies Meta<typeof Spinner>
export default meta
type Story = StoryObj<typeof meta>
export const SpinnerPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls('size', 'label'),
}
export const SpinnerVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <VariantGrid
          columns={['12 px', '16 px', '24 px']}
          rows={[
            {
              label: ru ? 'Диаметр' : 'Diameter',
              cells: [12, 16, 24].map(size => (
                <Spinner key={size} size={size} />
              )),
            },
          ]}
        />
      </UiCanvas>
    )
  },
}
export const SpinnerLabel: Story = {
  name: 'Accessible name',
  parameters: noControls(),
  render: function Label() {
    const ru = useStoryLocale() === 'ru'
    const label = ru ? 'Подготовка файла' : 'Preparing file'
    return (
      <UiCanvas>
        <VariantGrid
          columns={[
            ru ? 'С текстом' : 'With text',
            ru ? 'Без текста' : 'Without text',
          ]}
          rows={[
            {
              label: ru ? 'Статус' : 'Status',
              cells: [
                <span key="text" role="status" style={storyCaption}>
                  <Spinner /> {label}
                </span>,
                <Spinner key="alone" label={label} />,
              ],
            },
          ]}
        />
      </UiCanvas>
    )
  },
}

export const SpinnerLongLabel: Story = {
  name: 'Long label',
  parameters: noControls(),
  render: function LongLabel() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <WidthComparison wide={440} limit={180}>
          <span
            role="status"
            style={{
              ...storyCaption,
              display: 'flex',
              alignItems: 'flex-start',
              gap: 8,
            }}
          >
            <Spinner />
            <span style={{ overflowWrap: 'anywhere' }}>
              {ru
                ? 'Готовим файл СводкаЗаказовПоРегионамЗаИюнь2026.xlsx'
                : 'Preparing OrderSummaryByRegionForJune2026.xlsx'}
            </span>
          </span>
        </WidthComparison>
      </UiCanvas>
    )
  },
}
