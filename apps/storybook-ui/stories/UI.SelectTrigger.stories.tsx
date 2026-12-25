import { useState } from 'react'
import { Select } from '@base-ui/react/select'
import type {
  DemoMeta,
  DemoStory,
} from '../../../examples/storybook/shared/demoMeta'
import { Languages } from 'lucide-react'
import { expect, userEvent } from 'storybook/test'
import { Tooltip, SelectTrigger } from '@quarelle/ui'
import {
  PopupItem,
  PopupItemMark,
} from '../../../libs/ui/popup/src/items/PopupItem'
import { PopupSurface } from '../../../libs/ui/popup/src/surface/PopupSurface'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import { VariantGrid } from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { WidthComparison } from './__mocks__/WidthComparison'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'

type Args = {
  pending: boolean
  busy: boolean
  disabled: boolean
  variant: 'outline' | 'ghost'
  width: number
}

function LanguagePicker(args: Args) {
  const [index, setIndex] = useState(0)
  return <LanguageSelect {...args} index={index} setIndex={setIndex} />
}

function LanguageSelect({
  pending,
  busy,
  disabled,
  variant,
  width,
  index,
  setIndex,
}: Args & {
  index: number
  setIndex: (index: number) => void
}) {
  const ru = useStoryLocale() === 'ru'
  const languages = ru
    ? ['Английский (Великобритания)', 'Немецкий', 'Французский']
    : ['English (United Kingdom)', 'German', 'French']
  const [open, setOpen] = useState(false)
  const label = languages[index]!
  return (
    <Select.Root
      value={index}
      onValueChange={next => next !== null && setIndex(next)}
      open={open}
      onOpenChange={setOpen}
      disabled={disabled}
    >
      <Tooltip title={label} side="right" overflowOnly disabled={open}>
        <Select.Trigger
          aria-label={(ru ? 'Язык, ' : 'Language, ') + label}
          render={
            <SelectTrigger
              pending={pending}
              aria-busy={busy || undefined}
              {...(variant === 'ghost'
                ? { variant, start: <Languages /> }
                : { variant })}
              style={{ width: width || undefined, maxWidth: '100%' }}
            />
          }
        >
          {label}
        </Select.Trigger>
      </Tooltip>
      <Select.Portal>
        <PopupSurface
          positioner={
            <Select.Positioner
              side="bottom"
              align="start"
              alignItemWithTrigger={false}
            />
          }
          popup={<Select.Popup />}
        >
          <Select.List>
            {languages.map((language, value) => (
              <PopupItem
                key={value}
                render={<Select.Item value={value} />}
                label={
                  <Select.ItemText render={<span />}>
                    {language}
                  </Select.ItemText>
                }
                end={
                  <PopupItemMark
                    render={<Select.ItemIndicator />}
                    status="checked"
                  />
                }
              />
            ))}
          </Select.List>
        </PopupSurface>
      </Select.Portal>
    </Select.Root>
  )
}

const meta = {
  component: SelectTrigger,
  title: 'Quarelle/UI Kit/SelectTrigger',
  id: 'tessera-ui-selecttrigger',
  args: {
    pending: false,
    busy: false,
    disabled: false,
    variant: 'outline',
    width: 0,
  },
  argTypes: {
    pending: { control: 'boolean' },
    busy: { name: 'aria-busy', control: 'boolean' },
    disabled: { control: 'boolean' },
    variant: { control: 'inline-radio', options: ['outline', 'ghost'] },
    width: { control: { type: 'number', min: 0, step: 8 } },
  },
  render: args => (
    <UiCanvas>
      <LanguagePicker {...args} />
    </UiCanvas>
  ),
} satisfies DemoMeta<Args>
export default meta
type Story = DemoStory<typeof meta>

export const SelectTriggerPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls(
    'variant',
    'pending',
    'busy',
    'disabled',
    'width',
  ),
}
export const SelectTriggerVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <VariantGrid
        rows={[
          {
            label: 'Outline',
            cells: [<LanguagePicker key="outline" {...meta.args} />],
          },
          {
            label: 'Ghost',
            cells: [
              <LanguagePicker key="ghost" {...meta.args} variant="ghost" />,
            ],
          },
        ]}
      />
    </UiCanvas>
  ),
}
export const SelectTriggerGhost: Story = {
  name: 'Start',
  parameters: noControls(),
  args: { variant: 'ghost' },
}
export const SelectTriggerNarrow: Story = {
  name: 'Overflow',
  parameters: noControls(),
  render: function Overflow() {
    const [index, setIndex] = useState(0)
    const picker = { ...meta.args, index, setIndex }
    return (
      <UiCanvas>
        <WidthComparison limit={164}>
          <div
            style={{
              display: 'grid',
              justifyItems: 'start',
              gap: 12,
              maxWidth: '100%',
              gridTemplateColumns: 'minmax(0, 1fr)',
            }}
          >
            <LanguageSelect {...picker} />
            <LanguageSelect {...picker} variant="ghost" />
          </div>
        </WidthComparison>
      </UiCanvas>
    )
  },
}
export const SelectTriggerWaiting: Story = {
  name: 'Pending',
  parameters: noControls(),
  args: { pending: true },
  play: async ({ canvas, globals }) => {
    if (globals?.renderOnly) return
    const trigger = canvas.getByRole('combobox')
    await userEvent.click(trigger)
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  },
}
export const SelectTriggerBusy: Story = {
  name: 'Busy',
  parameters: noControls(),
  args: { busy: true },
}
export const SelectTriggerDisabled: Story = {
  name: 'Disabled',
  parameters: noControls(),
  args: { disabled: true },
}
export const SelectTriggerKeyboard: Story = {
  name: 'Keyboard',
  parameters: noControls(),
  args: { variant: 'ghost' },
}
