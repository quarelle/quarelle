import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import {
  Button,
  Popover,
  PanelStack,
  RadioGroup,
  TextField,
  type PanelStackProps,
} from '@quarelle/ui'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { VariantGrid } from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'

function useCopy() {
  return useStoryLocale() === 'ru'
    ? {
        settings: 'Настройки',
        profile: 'Профиль',
        language: 'Язык',
        name: 'Имя',
        back: (title: string) => 'Назад к разделу «' + title + '»',
        reset: 'Без сохранения',
        keep: 'С сохранением',
        jump: 'Перейти к языку',
        home: 'К настройкам',
      }
    : {
        settings: 'Settings',
        profile: 'Profile',
        language: 'Language',
        name: 'Name',
        back: (title: string) => 'Back to ' + title,
        reset: 'Reset on return',
        keep: 'Keep on return',
        jump: 'Go to language',
        home: 'Go to settings',
      }
}
const profile = ['profile']
const languagePath = ['profile', 'language']
const languageNames = { ru: 'Русский', en: 'English' }
const languages = [
  languageNames.en,
  'Español',
  'Français',
  'Italiano',
  'Português',
  languageNames.ru,
  'Deutsch',
  'Nederlands',
  'Polski',
]
const inset = {
  paddingInline: 'var(--qrl-comp-popup-item-padding-x)',
  paddingBlock: 4,
}
function Settings({
  longLabels,
  ...props
}: Pick<
  PanelStackProps,
  'path' | 'defaultPath' | 'onPathChange' | 'keepMounted'
> & { longLabels?: boolean }) {
  const copy = useCopy()
  const ru = useStoryLocale() === 'ru'
  const t = longLabels
    ? {
        ...copy,
        profile: ru
          ? 'Персональные настройки профиля пользователя'
          : 'Personal preferences for your user profile',
        language: ru
          ? 'Язык интерфейса и уведомлений по электронной почте'
          : 'Language for the interface and email notifications',
      }
    : copy
  const [language, setLanguage] = useState(
    ru ? languageNames.ru : languageNames.en,
  )
  return (
    <PanelStack root="settings" backLabel={t.back} {...props}>
      <PanelStack.Panel id="settings" title={t.settings}>
        <PanelStack.Item to="profile" title={t.profile} />
      </PanelStack.Panel>
      <PanelStack.Panel id="profile" title={t.profile}>
        <div style={inset}>
          <TextField label={t.name} defaultValue="Alex" />
        </div>
        <PanelStack.Item to="language" title={t.language} value={language} />
      </PanelStack.Panel>
      <PanelStack.Panel id="language" title={t.language}>
        <div style={inset}>
          <RadioGroup
            aria-label={t.language}
            value={language}
            onValueChange={setLanguage}
          >
            <div style={{ display: 'grid', gap: 10 }}>
              {languages.map(name => (
                <RadioGroup.Item key={name} value={name}>
                  {name}
                </RadioGroup.Item>
              ))}
            </div>
          </RadioGroup>
        </div>
      </PanelStack.Panel>
    </PanelStack>
  )
}
type Args = {
  keepMounted: boolean
  initial: 'settings' | 'profile' | 'language'
}
function Playground({ keepMounted, initial }: Args) {
  const t = useCopy()
  return (
    <UiCanvas>
      <div
        style={{
          minHeight: 310,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
        }}
      >
        <Popover>
          <Popover.Trigger>
            <Button>{t.settings}</Button>
          </Popover.Trigger>
          <Popover.Content label={t.settings} width={298} maxHeight={230}>
            <Settings
              keepMounted={keepMounted}
              defaultPath={
                initial === 'settings'
                  ? []
                  : initial === 'profile'
                    ? profile
                    : languagePath
              }
            />
          </Popover.Content>
        </Popover>
      </div>
    </UiCanvas>
  )
}
const meta = {
  title: 'Quarelle/UI Kit/PanelStack',
  id: 'tessera-ui-panelstack',
  args: { keepMounted: false, initial: 'settings' },
  argTypes: {
    initial: {
      control: 'inline-radio',
      options: ['settings', 'profile', 'language'],
    },
  },
  render: (args: Args) => <Playground {...args} />,
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>
export const PanelStackPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls('initial', 'keepMounted'),
}
const frame = { width: 262, maxWidth: '100%', height: 188 }
export const PanelStackVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants() {
    const t = useCopy()
    return (
      <UiCanvas>
        <VariantGrid
          rows={[false, true].map(keep => ({
            label: keep ? t.keep : t.reset,
            cells: [
              <div style={frame} key={String(keep)}>
                <Settings defaultPath={profile} keepMounted={keep} />
              </div>,
            ],
          }))}
        />
      </UiCanvas>
    )
  },
}
export const PanelStackLongLabel: Story = {
  name: 'Long titles and navigation',
  parameters: noControls(),
  render: function LongLabel() {
    return (
      <UiCanvas>
        <VariantGrid
          rows={(
            [
              [480, 240],
              [220, 240],
              [220, 80],
            ] as const
          ).map(([width, height]) => ({
            label: width + ' × ' + height + ' px',
            cells: [
              <div key={width} style={{ width, maxWidth: '100%', height }}>
                <Settings defaultPath={profile} longLabels />
              </div>,
            ],
          }))}
        />
      </UiCanvas>
    )
  },
}
export const PanelStackControlled: Story = {
  name: 'Controlled',
  parameters: noControls(),
  render: function Controlled() {
    const t = useCopy()
    const [path, setPath] = useState<string[]>([])
    return (
      <UiCanvas>
        <div style={{ display: 'grid', gap: 12 }}>
          <div>
            <Button onClick={() => setPath(path.length ? [] : languagePath)}>
              {path.length ? t.home : t.jump}
            </Button>
          </div>
          <div style={frame}>
            <Settings path={path} onPathChange={setPath} />
          </div>
        </div>
      </UiCanvas>
    )
  },
}
