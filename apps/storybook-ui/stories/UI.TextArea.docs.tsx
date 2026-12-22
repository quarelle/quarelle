import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsStates, DocsTranslation } from './DocsText'
import { textControlApi } from './__mocks__/textControlApi'

export const copy = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'TextArea — поле для ввода и редактирования многострочного текста.',
    en: 'TextArea lets users enter and edit multiple lines of text.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          'import { TextArea } from \'@quarelle/ui\'\n\n<TextArea lang="ru" label="О себе" />'
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          'import { TextArea } from \'@quarelle/ui\'\n\n<TextArea label="About me" />'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  autoSize: {
    title: { ru: 'Высота поля', en: 'Field height' },
    description: {
      ru: 'По умолчанию видны три строки. Задайте `rows` для постоянной высоты или `autoSize` для роста вместе с текстом. После `maxRows` появляется прокрутка. Введите несколько абзацев в любое поле и сравните высоту.',
      en: 'The default height is three rows. Set `rows` for a fixed height or `autoSize` to grow with the text. The field scrolls after `maxRows`. Enter several paragraphs in either field to compare the heights.',
    },
    example: {
      ru: 'import { TextArea } from \'@quarelle/ui\'\n\n<>\n  <TextArea label="Три строки" rows={3} />\n  <TextArea label="От трёх до восьми строк" autoSize={{ minRows: 3, maxRows: 8 }} />\n</>',
      en: 'import { TextArea } from \'@quarelle/ui\'\n\n<>\n  <TextArea label="Three rows" rows={3} />\n  <TextArea label="Three to eight rows" autoSize={{ minRows: 3, maxRows: 8 }} />\n</>',
    },
  },
  events: {
    title: { ru: 'Ввод и подтверждение', en: 'Editing and committing' },
    description: {
      ru: 'Enter начинает новую строку. Нажмите Tab, чтобы подтвердить правку и увидеть результат во втором поле. До выхода Escape возвращает исходный текст. Внутри Popover следующее нажатие закрывает панель. Действие Ctrl/Cmd+Enter задаёт приложение.',
      en: 'Enter starts a new line. Press Tab to commit the edit and see it in the second field. Before leaving, press Escape to restore the original text. Press Escape again to close an enclosing Popover. The application handles Ctrl/Cmd+Enter.',
    },
    example: {
      ru: 'import { useState } from \'react\'\nimport { TextArea } from \'@quarelle/ui\'\n\nfunction Bio() {\n  const [saved, setSaved] = useState(\'Проектирую интерфейсы.\')\n  return (\n    <>\n      <TextArea lang="ru" label="О себе" defaultValue={saved} onValueCommitted={setSaved} />\n      <TextArea label="Подтверждено" value={saved} readOnly />\n    </>\n  )\n}',
      en: "import { useState } from 'react'\nimport { TextArea } from '@quarelle/ui'\n\nfunction Bio() {\n  const [saved, setSaved] = useState('I design interfaces.')\n  return (\n    <>\n      <TextArea label=\"About me\" defaultValue={saved} onValueCommitted={setSaved} />\n      <TextArea label=\"Committed\" value={saved} readOnly />\n    </>\n  )\n}",
    },
  },
  counter: {
    title: {
      ru: 'Счётчик и ограничение длины',
      en: 'Character count and limit',
    },
    description: {
      ru: '`showCount` показывает длину справа от подписи. `maxLength` ограничивает ввод независимо от счётчика. Перевод строки занимает одну единицу UTF-16, а эмодзи может занимать несколько.',
      en: '`showCount` displays the length beside the label. `maxLength` limits input independently. A line break counts as one UTF-16 unit, while an emoji may use several.',
    },
    example: {
      ru: 'import { TextArea } from \'@quarelle/ui\'\n\n<TextArea lang="ru" label="О себе" showCount maxLength={60} />',
      en: 'import { TextArea } from \'@quarelle/ui\'\n\n<TextArea label="About me" showCount maxLength={60} />',
    },
  },
  overflow: {
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description: {
      ru: 'Длинная подпись переносится слева от счётчика. Длинные строки переносятся по ширине поля. Прокрутите текст внутри поля, чтобы прочитать остальные абзацы.',
      en: 'Long labels wrap to the left of the counter. Long lines wrap to the available width. Scroll within the field to read the remaining paragraphs.',
    },
    example: {
      ru: "import { TextArea } from '@quarelle/ui'\n\n<div style={{ width: 200, maxWidth: '100%' }}>\n  <TextArea lang=\"ru\" label=\"Информация для других участников\" showCount maxLength={240} defaultValue={'Проектирую интерфейсы.\\nПомогаю командам создавать дизайн-системы.\\nПишу о типографике.'} />\n</div>",
      en: "import { TextArea } from '@quarelle/ui'\n\n<div style={{ width: 200, maxWidth: '100%' }}>\n  <TextArea label=\"Information for other participants\" showCount maxLength={240} defaultValue={'I design interfaces.\\nI help teams build design systems.\\nI write about typography.'} />\n</div>",
    },
  },
  popover: {
    title: { ru: 'Редактирование в поповере', en: 'Editing in a popover' },
    description: {
      ru: 'Когда высота строки ограничена, TextAreaPopover показывает начало текста. Откройте поле, чтобы прочитать или изменить его целиком. Enter добавляет строку. Щелчок снаружи подтверждает изменение. Escape отменяет правку из поля или с панели. Если приложение заменило текст, отмена вернёт последнюю внешнюю версию. Смена `readOnly` или включение `disabled` закрывает редактор без подтверждения. Текущее значение остаётся у приложения. Для отправки текста по `name` используйте TextArea.',
      en: 'When height is limited, TextAreaPopover previews one line. Open it to read or edit the full text. Enter adds a line. Click outside to commit or press Escape to discard your edits. Escape also works when the panel has focus and restores the latest external value. Changing `readOnly` or enabling `disabled` closes the editor without committing. The app keeps its current value. Use TextArea to submit text by `name`.',
    },
    example: {
      ru: 'import { useState } from \'react\'\nimport { TextArea, TextAreaPopover } from \'@quarelle/ui\'\n\nfunction Bio({ initial }: { initial: string }) {\n  const [value, setValue] = useState(initial)\n  const [saved, setSaved] = useState(initial)\n  return (\n    <>\n      <TextAreaPopover\n        label="Информация для других участников"\n        value={value}\n        onValueChange={setValue}\n        onValueCommitted={setSaved}\n        width={360}\n        maxHeight={260}\n        rows={6}\n      />\n      <TextArea label="Подтверждено" value={saved} readOnly />\n    </>\n  )\n}',
      en: 'import { useState } from \'react\'\nimport { TextArea, TextAreaPopover } from \'@quarelle/ui\'\n\nfunction Bio({ initial }: { initial: string }) {\n  const [value, setValue] = useState(initial)\n  const [saved, setSaved] = useState(initial)\n  return (\n    <>\n      <TextAreaPopover\n        label="Information for other participants"\n        value={value}\n        onValueChange={setValue}\n        onValueCommitted={setSaved}\n        width={360}\n        maxHeight={260}\n        rows={6}\n      />\n      <TextArea label="Committed" value={saved} readOnly />\n    </>\n  )\n}',
    },
  },
  form: {
    title: { ru: 'Отправка и сброс', en: 'Submit and reset' },
    description: {
      ru: 'Для отправки текста с переносами строк задайте `name`. В этом примере описание обязательно и должно содержать хотя бы пять символов. Сразу после `form.reset()` в `FormData` доступно исходное `defaultValue`. Если приложение управляет `value`, восстановите его в `onReset`. Кнопка сброса отменяет правку без подтверждения. Если в `onReset` вызвать `preventDefault()`, введённое значение сохранится.',
      en: 'Set `name` to submit text with line breaks. This example requires at least five characters. After `form.reset()`, `FormData` immediately reflects `defaultValue`. For a controlled field, restore `value` in `onReset`. Clicking Reset discards the edit without committing it. Calling `preventDefault()` in `onReset` keeps the edit.',
    },
    example: {
      ru: 'import { Form, TextArea } from \'@quarelle/ui\'\n\n<Form>\n  <TextArea lang="ru" label="О себе" name="bio" defaultValue="Проектирую интерфейсы." required minLength={5} />\n  <button type="submit">Сохранить</button>\n  <button type="reset">Сбросить</button>\n</Form>',
      en: 'import { Form, TextArea } from \'@quarelle/ui\'\n\n<Form>\n  <TextArea label="About me" name="bio" defaultValue="I design interfaces." required minLength={5} />\n  <button type="submit">Save</button>\n  <button type="reset">Reset</button>\n</Form>',
    },
  },
  invalid: {
    title: { ru: 'Ошибка приложения', en: 'Application error' },
    description: {
      ru: 'Если правила профиля запрещают ссылки, приложение может передать причину через `error`. Удалите ссылку из описания. Пока ошибка активна, поле блокирует подтверждение и отправку формы.',
      en: 'If profile rules prohibit links, pass the reason through `error`. Remove the link from the bio. An active error blocks both commit and submission.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { TextArea } from '@quarelle/ui'\n\nfunction Bio() {\n  const [bio, setBio] = useState('Проектирую интерфейсы. https://example.com')\n  const error = /https?:\\/\\//i.test(bio) ? 'Уберите ссылку из описания.' : undefined\n\n  return (\n    <TextArea lang=\"ru\" label=\"О себе\"\n      value={bio}\n      onValueChange={setBio}\n      error={error}\n    />\n  )\n}",
      en: "import { useState } from 'react'\nimport { TextArea } from '@quarelle/ui'\n\nfunction Bio() {\n  const [bio, setBio] = useState('I design interfaces. https://example.com')\n  const error = /https?:\\/\\//i.test(bio) ? 'Remove the link from your bio.' : undefined\n\n  return (\n    <TextArea label=\"About me\"\n      value={bio}\n      onValueChange={setBio}\n      error={error}\n    />\n  )\n}",
    },
  },
  readOnly: {
    title: { ru: 'Только для чтения', en: 'Read only' },
    description: {
      ru: 'В режиме readOnly текст можно выделять и копировать. TextAreaPopover по-прежнему открывается по клику, Enter или пробелу. Нажмите Escape, чтобы закрыть его.',
      en: 'Read-only text can be selected and copied. Click the preview or press Enter or Space to open TextAreaPopover. Press Escape to close it.',
    },
    example: {
      ru: 'import { TextArea, TextAreaPopover } from \'@quarelle/ui\'\n\nconst bio = \'Проектирую интерфейсы.\\nПомогаю командам создавать дизайн-системы.\\nПишу о типографике.\\nВ свободное время фотографирую город.\'\n\n;<>\n  <TextArea label="О себе" value={bio} readOnly />\n  <TextAreaPopover label="О себе в поповере" value={bio} readOnly />\n</>',
      en: 'import { TextArea, TextAreaPopover } from \'@quarelle/ui\'\n\nconst bio = \'I design interfaces.\\nI help teams build design systems.\\nI write about typography.\\nIn my free time I photograph the city.\'\n\n;<>\n  <TextArea label="About me" value={bio} readOnly />\n  <TextAreaPopover label="About me in a popover" value={bio} readOnly />\n</>',
    },
  },
  disabled: {
    title: { ru: 'Недоступное поле', en: 'Disabled' },
    description: {
      ru: 'Если описание неприменимо, отключите поле. Браузер пропустит его при обходе клавишей Tab и отправке формы.',
      en: 'Disable the field when the bio does not apply. The browser skips it during keyboard navigation and form submission.',
    },
    example: {
      ru: 'import { TextArea } from \'@quarelle/ui\'\n\n<TextArea lang="ru" label="О себе" defaultValue="Проектирую интерфейсы." disabled />',
      en: 'import { TextArea } from \'@quarelle/ui\'\n\n<TextArea label="About me" defaultValue="I design interfaces." disabled />',
    },
  },
} satisfies DocsStates
export const api = {
  TextArea: {
    ...textControlApi,
    lang: [
      'Язык сообщений. Учитывается язык родителя.',
      'Message language. Inherits from ancestors.',
    ],
    rows: [
      'Число видимых строк при постоянной высоте.',
      'Visible lines in fixed-height mode.',
      '3',
    ],
    autoSize: [
      'Рост по содержимому. По умолчанию от трёх строк без верхней границы. В объекте можно указать minRows и maxRows. Исключает rows.',
      'Grow with content, starting at three rows with no upper bound. Set minRows and maxRows to adjust the bounds. Mutually exclusive with rows.',
      'false',
    ],
    onValueCommitted: [
      'Допустимое изменение при выходе из поля.',
      'Valid change when focus leaves the field.',
    ],
    onKeyDown: [
      'Обработчик клавиш на нативном textarea.',
      'Keyboard handler on the native textarea.',
    ],
  },
  TextAreaPopover: {
    label: ['Подпись поля и окна редактора.', 'Preview and editor label.'],
    value: ['Текущий текст, включая правки.', 'Current text, including edits.'],
    onValueChange: [
      'Обновляет значение при вводе и отмене.',
      'Updates the value on input and rollback.',
    ],
    onValueCommitted: [
      'Получает изменённый текст при закрытии.',
      'Receives changed text on dismissal.',
    ],
    placeholder: ['Подсказка в пустом поле.', 'Hint when empty.'],
    width: [
      'Ширина в пикселях или trigger по ширине кнопки.',
      'Width in pixels or trigger to match the button.',
      '400',
    ],
    maxHeight: [
      'Максимальная высота поповера в пикселях.',
      'Maximum panel height in pixels.',
      '320',
    ],
    rows: ['Число видимых строк.', 'Visible editor rows.', '6'],
    readOnly: [
      'Разрешает открыть и скопировать текст.',
      'Allows opening and copying only.',
    ],
    disabled: ['Блокирует открытие.', 'Prevents opening.'],
  },
} satisfies ApiSections
