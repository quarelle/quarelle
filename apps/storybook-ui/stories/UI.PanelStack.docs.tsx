import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsTranslation, DocsStates } from './DocsText'
import markdown from '../../../docs/ui-kit/components/PanelStack.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const panelStackDocs = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'PanelStack opens nested sections in one panel and returns the user to the original item.',
  },
  keyboard: {
    ru: 'Откройте настройки, затем профиль и язык. При входе фокус переходит на кнопку возврата. Escape сначала закрывает вложенный контрол, затем возвращает по одному разделу и на корневом уровне закрывает поповер. Возврат восстанавливает прокрутку и фокус исходной строки. Если фокус уже за пределами панели, он остаётся там. Без `path` удаление раздела сокращает путь до ближайшего доступного родителя.',
    en: 'Open Settings, then Profile and Language. Focus moves to the back button. Escape closes an open nested control first, then goes back one level at a time and closes the popover at the root. Returning restores scroll and focus to the original row. Focus outside the stack stays in place. Without `path`, removing a section trims the path to its nearest remaining parent.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: (
      <Source
        language="tsx"
        code={
          'import { PanelStack, RadioGroup } from \'@quarelle/ui\'\n\n<PanelStack\n  root="settings"\n  backLabel={title => \'Back to \' + title}\n>\n  <PanelStack.Panel id="settings" title="Settings">\n    <PanelStack.Item to="profile" title="Profile" />\n  </PanelStack.Panel>\n  <PanelStack.Panel id="profile" title="Profile">\n    <PanelStack.Item to="language" title="Language" />\n  </PanelStack.Panel>\n  <PanelStack.Panel id="language" title="Language">\n    <RadioGroup aria-label="Language" defaultValue="en">\n      <RadioGroup.Item value="en">English</RadioGroup.Item>\n      <RadioGroup.Item value="ru">Russian</RadioGroup.Item>\n    </RadioGroup>\n  </PanelStack.Panel>\n</PanelStack>'
        }
      />
    ),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'Edit the name, open Language and return to Profile. By default the field mounts again. With keepMounted, a visited section retains the name until the panel closes.',
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: (
      <Source
        language="tsx"
        code={
          '<PanelStack\n  root="settings"\n  backLabel={title => \'Back to \' + title}\n  defaultPath={[\'profile\']}\n  keepMounted\n>\n  <PanelStack.Panel id="settings" title="Settings">\n    <PanelStack.Item to="profile" title="Profile" />\n  </PanelStack.Panel>\n  <PanelStack.Panel id="profile" title="Profile">\n    <TextField label="Name" defaultValue="Alex" />\n    <PanelStack.Item to="language" title="Language" />\n  </PanelStack.Panel>\n  <PanelStack.Panel id="language" title="Language">\n    <LanguagePicker />\n  </PanelStack.Panel>\n</PanelStack>'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  longLabel: guide.state({
    title: {
      ru: 'Длинные заголовки и названия переходов',
      en: 'Long titles and navigation labels',
    },
    description:
      'Section titles and navigation labels wrap. If less than one row fits below the title, the entire section scrolls, including its back button. Escape returns focus to the original item.',
    example:
      '<div style={{ width: 220, height: 80 }}>\n  <PanelStack root="profile" backLabel={title => \'Back to \' + title}>\n    <PanelStack.Panel id="profile" title="Personal preferences for your user profile">\n      <PanelStack.Item\n        to="language"\n        title="Language for the interface and email notifications"\n        value={language}\n      />\n    </PanelStack.Panel>\n    <PanelStack.Panel id="language" title="Language for the interface and email notifications">\n      {languageOptions}\n    </PanelStack.Panel>\n  </PanelStack>\n</div>',
  }),
  controlled: guide.state({
    title: { ru: 'Управление извне', en: 'Controlled navigation' },
    description:
      'Go to language jumps two levels down. The path lists panel IDs without the root. Back and Escape request a path one step shorter. Keep the path unchanged to decline a request.',
    example:
      'import { useState } from \'react\'\nimport { Button, PanelStack } from \'@quarelle/ui\'\n\nfunction Settings() {\n  const [path, setPath] = useState<string[]>([])\n  return (\n    <>\n      <Button onClick={() => setPath(path.length ? [] : [\'profile\', \'language\'])}>\n        {path.length ? \'Go to settings\' : \'Go to language\'}\n      </Button>\n      <PanelStack\n        root="settings"\n        backLabel={title => \'Back to \' + title}\n        path={path}\n        onPathChange={setPath}\n      >\n        <PanelStack.Panel id="settings" title="Settings">\n          <PanelStack.Item to="profile" title="Profile" />\n        </PanelStack.Panel>\n        <PanelStack.Panel id="profile" title="Profile">\n          <PanelStack.Item to="language" title="Language" />\n        </PanelStack.Panel>\n        <PanelStack.Panel id="language" title="Language">\n          <LanguagePicker />\n        </PanelStack.Panel>\n      </PanelStack>\n    </>\n  )\n}',
  }),
} satisfies DocsStates

export const api = uiPages.PanelStack
