import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Languages } from 'lucide-react'
import { NavigationItem } from '@quarelle/ui'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { WidthComparison } from './__mocks__/WidthComparison'
import { VariantGrid } from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'

function useCopy() {
  return useStoryLocale() === 'ru'
    ? {
        title: 'Язык',
        description: 'Язык интерфейса',
        value: 'Русский',
        long: 'Английский (Великобритания)',
        back: 'Назад к настройкам',
        open: 'Переход',
        locked: 'Недоступно',
        text: 'Текст',
        overflow: 'Длинное значение',
      }
    : {
        title: 'Language',
        description: 'Interface language',
        value: 'English',
        long: 'English (United Kingdom)',
        back: 'Back to settings',
        open: 'Navigation',
        locked: 'Unavailable',
        text: 'Text',
        overflow: 'Long value',
      }
}
type Args = {
  disabled: boolean
  withStart: boolean
  withDescription: boolean
  withValue: boolean
}
function Language({
  disabled,
  withStart,
  withDescription,
  withValue,
  staticRow,
  long,
  title,
}: Args & { staticRow?: boolean; long?: boolean; title?: string }) {
  const t = useCopy()
  const [inside, setInside] = useState(false)
  return (
    <div style={{ width: title ? '100%' : 264, maxWidth: '100%' }}>
      <NavigationItem
        title={inside ? t.back : (title ?? t.title)}
        description={!inside && withDescription ? t.description : undefined}
        start={!inside && withStart ? <Languages size={16} /> : undefined}
        value={!inside && withValue ? (long ? t.long : t.value) : undefined}
        direction={inside ? 'back' : 'forward'}
        disabled={!inside && disabled}
        onAction={staticRow ? undefined : () => setInside(!inside)}
      />
    </div>
  )
}
const defaults = {
  disabled: false,
  withStart: false,
  withDescription: false,
  withValue: true,
}
const meta = {
  title: 'Quarelle/UI Kit/NavigationItem',
  id: 'tessera-ui-navigationitem',
  args: defaults,
  render: (args: Args) => (
    <UiCanvas>
      <Language {...args} />
    </UiCanvas>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>
export const NavigationItemPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls(
    'disabled',
    'withStart',
    'withDescription',
    'withValue',
  ),
}
export const NavigationItemVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants() {
    const t = useCopy()
    return (
      <UiCanvas>
        <VariantGrid
          rows={[
            { label: t.open, cells: [<Language key="open" {...defaults} />] },
            {
              label: t.locked,
              cells: [<Language key="locked" {...defaults} disabled />],
            },
            {
              label: t.text,
              cells: [<Language key="text" {...defaults} staticRow />],
            },
            {
              label: t.overflow,
              cells: [<Language key="long" {...defaults} long />],
            },
          ]}
        />
      </UiCanvas>
    )
  },
}
export const NavigationItemLongLabel: Story = {
  name: 'Long label',
  parameters: noControls(),
  render: function LongLabel() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <WidthComparison wide={460} limit={248}>
          <Language
            {...defaults}
            withStart
            title={
              ru
                ? 'Язык уведомлений по электронной почте'
                : 'Language for email notifications'
            }
          />
        </WidthComparison>
      </UiCanvas>
    )
  },
}
