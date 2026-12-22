import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsTranslation, DocsStates } from './DocsText'
export const panelStackDocs = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'PanelStack открывает вложенные разделы в одной панели и возвращает пользователя к исходному пункту.',
    en: 'PanelStack opens nested sections in one panel and returns the user to the original item.',
  },
  keyboard: {
    ru: 'Откройте настройки, затем профиль и язык. При входе фокус переходит на кнопку возврата. Escape сначала закрывает вложенный контрол, затем возвращает по одному разделу и на корневом уровне закрывает поповер. Возврат восстанавливает прокрутку и фокус исходной строки. Если фокус уже за пределами панели, он остаётся там. Без `path` удаление раздела сокращает путь до ближайшего доступного родителя.',
    en: 'Open Settings, then Profile and Language. Focus moves to the back button. Escape closes an open nested control first, then goes back one level at a time and closes the popover at the root. Returning restores scroll and focus to the original row. Focus outside the stack stays in place. Without `path`, removing a section trims the path to its nearest remaining parent.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          'import { PanelStack, RadioGroup } from \'@quarelle/ui\'\n\n<PanelStack\n  root="settings"\n  backLabel={title => \'Назад к разделу \' + title}\n>\n  <PanelStack.Panel id="settings" title="Настройки">\n    <PanelStack.Item to="profile" title="Профиль" />\n  </PanelStack.Panel>\n  <PanelStack.Panel id="profile" title="Профиль">\n    <PanelStack.Item to="language" title="Язык" />\n  </PanelStack.Panel>\n  <PanelStack.Panel id="language" title="Язык">\n    <RadioGroup aria-label="Язык" defaultValue="en">\n      <RadioGroup.Item value="en">English</RadioGroup.Item>\n      <RadioGroup.Item value="ru">Русский</RadioGroup.Item>\n    </RadioGroup>\n  </PanelStack.Panel>\n</PanelStack>'
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          'import { PanelStack, RadioGroup } from \'@quarelle/ui\'\n\n<PanelStack\n  root="settings"\n  backLabel={title => \'Back to \' + title}\n>\n  <PanelStack.Panel id="settings" title="Settings">\n    <PanelStack.Item to="profile" title="Profile" />\n  </PanelStack.Panel>\n  <PanelStack.Panel id="profile" title="Profile">\n    <PanelStack.Item to="language" title="Language" />\n  </PanelStack.Panel>\n  <PanelStack.Panel id="language" title="Language">\n    <RadioGroup aria-label="Language" defaultValue="en">\n      <RadioGroup.Item value="en">English</RadioGroup.Item>\n      <RadioGroup.Item value="ru">Russian</RadioGroup.Item>\n    </RadioGroup>\n  </PanelStack.Panel>\n</PanelStack>'
        }
      />
    ),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'Измените имя, откройте «Язык» и вернитесь в профиль. По умолчанию поле создаётся заново. С keepMounted посещённый раздел остаётся в памяти и сохраняет введённое имя до закрытия панели.',
    en: 'Edit the name, open Language and return to Profile. By default the field mounts again. With keepMounted, a visited section retains the name until the panel closes.',
  },
  variantCode: {
    ru: (
      <Source
        language="tsx"
        code={
          '<PanelStack\n  root="settings"\n  backLabel={title => \'Назад к разделу \' + title}\n  defaultPath={[\'profile\']}\n  keepMounted\n>\n  <PanelStack.Panel id="settings" title="Настройки">\n    <PanelStack.Item to="profile" title="Профиль" />\n  </PanelStack.Panel>\n  <PanelStack.Panel id="profile" title="Профиль">\n    <TextField label="Имя" defaultValue="Alex" />\n    <PanelStack.Item to="language" title="Язык" />\n  </PanelStack.Panel>\n  <PanelStack.Panel id="language" title="Язык">\n    <LanguagePicker />\n  </PanelStack.Panel>\n</PanelStack>'
        }
      />
    ),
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
  longLabel: {
    title: {
      ru: 'Длинные заголовки и названия переходов',
      en: 'Long titles and navigation labels',
    },
    description: {
      ru: 'Заголовок и название перехода переносятся на несколько строк. Если под заголовком не помещается одна строка содержимого, раздел прокручивается вместе с кнопкой возврата. Escape возвращает фокус на исходный переход.',
      en: 'Section titles and navigation labels wrap. If less than one row fits below the title, the entire section scrolls, including its back button. Escape returns focus to the original item.',
    },
    example: {
      ru: '<div style={{ width: 220, height: 80 }}>\n  <PanelStack root="profile" backLabel={title => \'Назад к разделу \' + title}>\n    <PanelStack.Panel id="profile" title="Персональные настройки профиля пользователя">\n      <PanelStack.Item\n        to="language"\n        title="Язык интерфейса и уведомлений по электронной почте"\n        value={language}\n      />\n    </PanelStack.Panel>\n    <PanelStack.Panel id="language" title="Язык интерфейса и уведомлений по электронной почте">\n      {languageOptions}\n    </PanelStack.Panel>\n  </PanelStack>\n</div>',
      en: '<div style={{ width: 220, height: 80 }}>\n  <PanelStack root="profile" backLabel={title => \'Back to \' + title}>\n    <PanelStack.Panel id="profile" title="Personal preferences for your user profile">\n      <PanelStack.Item\n        to="language"\n        title="Language for the interface and email notifications"\n        value={language}\n      />\n    </PanelStack.Panel>\n    <PanelStack.Panel id="language" title="Language for the interface and email notifications">\n      {languageOptions}\n    </PanelStack.Panel>\n  </PanelStack>\n</div>',
    },
  },
  controlled: {
    title: { ru: 'Управление извне', en: 'Controlled navigation' },
    description: {
      ru: 'Кнопка «Перейти к языку» открывает сразу второй раздел вложенности. Путь содержит идентификаторы разделов без корневого. Кнопка возврата и Escape сокращают путь на один шаг. Приложение может отклонить переход, оставив путь прежним.',
      en: 'Go to language jumps two levels down. The path lists panel IDs without the root. Back and Escape request a path one step shorter. Keep the path unchanged to decline a request.',
    },
    example: {
      ru: 'import { useState } from \'react\'\nimport { Button, PanelStack } from \'@quarelle/ui\'\n\nfunction Settings() {\n  const [path, setPath] = useState<string[]>([])\n  return (\n    <>\n      <Button onClick={() => setPath(path.length ? [] : [\'profile\', \'language\'])}>\n        {path.length ? \'К настройкам\' : \'Перейти к языку\'}\n      </Button>\n      <PanelStack\n        root="settings"\n        backLabel={title => \'Назад к разделу \' + title}\n        path={path}\n        onPathChange={setPath}\n      >\n        <PanelStack.Panel id="settings" title="Настройки">\n          <PanelStack.Item to="profile" title="Профиль" />\n        </PanelStack.Panel>\n        <PanelStack.Panel id="profile" title="Профиль">\n          <PanelStack.Item to="language" title="Язык" />\n        </PanelStack.Panel>\n        <PanelStack.Panel id="language" title="Язык">\n          <LanguagePicker />\n        </PanelStack.Panel>\n      </PanelStack>\n    </>\n  )\n}',
      en: 'import { useState } from \'react\'\nimport { Button, PanelStack } from \'@quarelle/ui\'\n\nfunction Settings() {\n  const [path, setPath] = useState<string[]>([])\n  return (\n    <>\n      <Button onClick={() => setPath(path.length ? [] : [\'profile\', \'language\'])}>\n        {path.length ? \'Go to settings\' : \'Go to language\'}\n      </Button>\n      <PanelStack\n        root="settings"\n        backLabel={title => \'Back to \' + title}\n        path={path}\n        onPathChange={setPath}\n      >\n        <PanelStack.Panel id="settings" title="Settings">\n          <PanelStack.Item to="profile" title="Profile" />\n        </PanelStack.Panel>\n        <PanelStack.Panel id="profile" title="Profile">\n          <PanelStack.Item to="language" title="Language" />\n        </PanelStack.Panel>\n        <PanelStack.Panel id="language" title="Language">\n          <LanguagePicker />\n        </PanelStack.Panel>\n      </PanelStack>\n    </>\n  )\n}',
    },
  },
} satisfies DocsStates
export const api = {
  PanelStack: {
    root: ['Идентификатор корневого раздела.', 'ID of the root panel.'],
    path: [
      'Путь от корня до активного раздела без самого корня.',
      'Nested panel IDs, excluding the root.',
    ],
    defaultPath: [
      'Начальный путь при внутреннем управлении.',
      'Initial path for uncontrolled navigation.',
    ],
    onPathChange: [
      'Получает запрошенный путь.',
      'Receives the requested path.',
    ],
    backLabel: [
      'Формирует доступное имя кнопки возврата из названия родительского раздела.',
      'Builds the accessible back button name from the parent title.',
    ],
    keepMounted: [
      'Сохраняет посещённые разделы скрытыми при переходах. По умолчанию выключено.',
      'Keeps visited panels mounted and hidden. Off by default.',
    ],
    children: [
      'Прямые дочерние элементы PanelStack.Panel.',
      'Direct PanelStack.Panel children.',
    ],
  },
  PanelStackPanel: {
    id: ['Уникальный идентификатор раздела.', 'Unique panel ID.'],
    title: ['Заголовок раздела.', 'Panel title.'],
    children: [
      'Прокручиваемое содержимое под заголовком.',
      'Scrollable content under the heading.',
    ],
  },
  PanelStackItem: {
    to: ['Идентификатор раздела назначения.', 'Destination panel ID.'],
    title: ['Подпись перехода.', 'Destination label.'],
    description: ['Пояснение под подписью.', 'Description below the label.'],
    start: ['Декоративный элемент слева.', 'Leading decoration.'],
    value: ['Текущее значение справа.', 'Trailing value.'],
    disabled: [
      'Блокирует переход и сохраняет фокус.',
      'Prevents navigation and keeps the row focusable.',
    ],
  },
} satisfies ApiSections
