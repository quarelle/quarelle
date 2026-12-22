import { useRef } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import Typography from '@mui/material/Typography'
import { EmptyState } from '@heroui/react'
import type { UiRoleProps } from '@quarelle/core'
import { StoryComponent } from './DataGridStory'
import { dataGridMeta } from './dataGridMeta'
import { normalizeArgs } from './__mocks__/utils/normalizeArgs'
import { AppearanceTheme, type DesignSystem } from './demos/AppearanceTheme'
import { appearanceFeatures } from './demos/appearanceFeatures'
import { heroIcons, materialIcons } from './demos/appearanceIcons'
import { MaterialCheckbox } from './demos/MaterialCheckbox'
import { MaterialGridIconButton } from './demos/MaterialGridIconButton'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'

function MaterialEmpty({ title }: UiRoleProps['EmptyState']) {
  return <Typography color="text.secondary">{title}</Typography>
}
function HeroEmpty({ title }: UiRoleProps['EmptyState']) {
  return <EmptyState>{title}</EmptyState>
}

const systems = {
  Quarelle: { components: undefined, icons: undefined },
  'Material UI': {
    icons: materialIcons,
    components: {
      Checkbox: MaterialCheckbox,
      IconButton: MaterialGridIconButton,
      EmptyState: MaterialEmpty,
    },
  },
  HeroUI: { icons: heroIcons, components: { EmptyState: HeroEmpty } },
}
type Args = { system: DesignSystem; showStub: boolean }

function Example({ system, showStub, dark }: Args & { dark: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const locale = useStoryLocale()
  const title = locale === 'ru' ? 'Нет данных' : 'No data'
  const Empty = systems[system].components?.EmptyState
  return (
    <AppearanceTheme system={system} dark={dark}>
      <StoryComponent
        {...normalizeArgs({
          ...dataGridMeta.args,
          ...appearanceFeatures,
          height: '500',
          maxHeight: '500',
          containerHeight: '600',
          paginationPageNumbers: 'input',
          locale,
          showStub,
        })}
        {...systems[system]}
        colorMode={dark ? 'dark' : 'light'}
        portalContainer={host}
        stubs={
          Empty ? { noData: <Empty title={title} size="compact" /> } : undefined
        }
      />
      <div ref={host} data-portal-host="" />
    </AppearanceTheme>
  )
}

const meta = {
  title: 'Quarelle/Customization/Design systems',
  id: 'tessera-customization-design-systems',
  globals: { palette: 'tessera' },
  args: { system: 'Quarelle', showStub: false },
  argTypes: {
    system: { control: 'inline-radio', options: Object.keys(systems) },
    showStub: { control: 'boolean' },
  },
  render: (args, { globals }) => (
    <Example
      {...args}
      dark={
        globals.theme === 'dark' ||
        (globals.theme === 'system' &&
          matchMedia('(prefers-color-scheme: dark)').matches)
      }
    />
  ),
} satisfies Meta<Args>
export default meta
export const DesignSystemsPlayground: StoryObj<Args> = {
  name: 'Playground',
  parameters: { controls: { include: ['system', 'showStub'] } },
}
