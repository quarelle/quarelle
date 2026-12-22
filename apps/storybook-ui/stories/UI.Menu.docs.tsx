import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsTranslation, DocsStates } from './DocsText'
export const menuDocs = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Menu открывает список команд и настроек для текущего объекта.',
    en: 'Menu opens a list of commands and settings for the current object.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          "import { Button, Menu, Spinner } from '@quarelle/ui'\n\n<Menu>\n  <Menu.Trigger>\n    <Button>Документ</Button>\n  </Menu.Trigger>\n  <Menu.Content>\n    <Menu.Item onSelect={copyDocument}>Создать копию</Menu.Item>\n    <Menu.Item onSelect={printDocument}>Напечатать</Menu.Item>\n    <Menu.Separator />\n    <Menu.Item danger onSelect={confirmDeletion}>Удалить</Menu.Item>\n  </Menu.Content>\n</Menu>"
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          "import { Button, Menu, Spinner } from '@quarelle/ui'\n\n<Menu>\n  <Menu.Trigger>\n    <Button>Document</Button>\n  </Menu.Trigger>\n  <Menu.Content>\n    <Menu.Item onSelect={copyDocument}>Make a copy</Menu.Item>\n    <Menu.Item onSelect={printDocument}>Print</Menu.Item>\n    <Menu.Separator />\n    <Menu.Item danger onSelect={confirmDeletion}>Delete</Menu.Item>\n  </Menu.Content>\n</Menu>"
        }
      />
    ),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'Команда выполняет действие, флажок меняет независимую настройку, а группа переключателей позволяет выбрать один вариант. Объединяйте связанные пункты в `Menu.Group`. Чтобы отделить команду без заголовка, добавьте `Menu.Separator`. Свойство `danger` выделяет пункт цветом. Перед необратимым удалением закройте меню и запросите подтверждение в приложении.',
    en: 'A command performs an action, a checkbox toggles a setting and a radio group allows one choice. Use `Menu.Group` for related items and `Menu.Separator` to separate a command without a heading. The `danger` prop changes the item color. For permanent deletion, close the menu and ask for confirmation in the application.',
  },
  variantCode: {
    ru: (
      <Source
        language="tsx"
        code={
          '<Menu>\n  <Menu.Trigger>\n    <Button>Документ</Button>\n  </Menu.Trigger>\n  <Menu.Content>\n    <Menu.Group label="Файл">\n      <Menu.Item onSelect={copyDocument}>Создать копию</Menu.Item>\n      <Menu.Item onSelect={printDocument}>Напечатать</Menu.Item>\n    </Menu.Group>\n    <Menu.Separator />\n    <Menu.Item danger onSelect={confirmDeletion}>Удалить</Menu.Item>\n  </Menu.Content>\n</Menu>'
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          '<Menu>\n  <Menu.Trigger>\n    <Button>Document</Button>\n  </Menu.Trigger>\n  <Menu.Content>\n    <Menu.Group label="File">\n      <Menu.Item onSelect={copyDocument}>Make a copy</Menu.Item>\n      <Menu.Item onSelect={printDocument}>Print</Menu.Item>\n    </Menu.Group>\n    <Menu.Separator />\n    <Menu.Item danger onSelect={confirmDeletion}>Delete</Menu.Item>\n  </Menu.Content>\n</Menu>'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  longLabel: {
    title: { ru: 'Длинные команды', en: 'Long commands' },
    description: {
      ru: 'Оставляйте команду целиком. Если она занимает несколько строк, нажатие на любую строку выполняет одно и то же действие.',
      en: 'Keep the entire command visible. When it wraps, clicking any line performs the same action.',
    },
    example: {
      ru: '<Menu>\n  <Menu.Trigger><Button>Отображение</Button></Menu.Trigger>\n  <Menu.Content>\n    <Menu.CheckboxItem checked={changes} onCheckedChange={setChanges}>\n      Выделять изменения, внесённые после последнего просмотра документа\n    </Menu.CheckboxItem>\n  </Menu.Content>\n</Menu>',
      en: '<Menu>\n  <Menu.Trigger><Button>Display</Button></Menu.Trigger>\n  <Menu.Content>\n    <Menu.CheckboxItem checked={changes} onCheckedChange={setChanges}>\n      Highlight changes made since you last viewed the document\n    </Menu.CheckboxItem>\n  </Menu.Content>\n</Menu>',
    },
  },

  keyboard: {
    title: { ru: 'Клавиатура', en: 'Keyboard' },
    description: {
      ru: 'Enter открывает меню. Стрелки вверх и вниз перемещают фокус между пунктами. Для перехода к команде введите первые буквы её названия. Escape возвращает фокус на кнопку.',
      en: 'Enter opens the menu. Move with the up and down arrows or type the first letters of a command. Escape returns focus to the button.',
    },
    example: {
      ru: '<Menu>\n  <Menu.Trigger>\n    <Button>Документ</Button>\n  </Menu.Trigger>\n  <Menu.Content>\n    <Menu.Item onSelect={copyDocument}>Создать копию</Menu.Item>\n    <Menu.Item onSelect={printDocument}>Напечатать</Menu.Item>\n    <Menu.Separator />\n    <Menu.Item danger onSelect={confirmDeletion}>Удалить</Menu.Item>\n  </Menu.Content>\n</Menu>',
      en: '<Menu>\n  <Menu.Trigger>\n    <Button>Document</Button>\n  </Menu.Trigger>\n  <Menu.Content>\n    <Menu.Item onSelect={copyDocument}>Make a copy</Menu.Item>\n    <Menu.Item onSelect={printDocument}>Print</Menu.Item>\n    <Menu.Separator />\n    <Menu.Item danger onSelect={confirmDeletion}>Delete</Menu.Item>\n  </Menu.Content>\n</Menu>',
    },
  },
  checkboxes: {
    title: { ru: 'Независимые настройки', en: 'Independent settings' },
    description: {
      ru: 'Пробел или щелчок меняет состояние флажка. Меню остаётся открытым, чтобы можно было изменить несколько настроек подряд.',
      en: 'Click or press Space to toggle a setting. The menu stays open so you can change several settings in a row.',
    },
    example: {
      ru: '<Menu>\n  <Menu.Trigger>\n    <Button>Отображение</Button>\n  </Menu.Trigger>\n  <Menu.Content>\n    <Menu.CheckboxItem checked={lines} onCheckedChange={setLines}>\n      Номера строк\n    </Menu.CheckboxItem>\n    <Menu.CheckboxItem checked={comments} onCheckedChange={setComments}>\n      Комментарии\n    </Menu.CheckboxItem>\n  </Menu.Content>\n</Menu>',
      en: '<Menu>\n  <Menu.Trigger>\n    <Button>Display</Button>\n  </Menu.Trigger>\n  <Menu.Content>\n    <Menu.CheckboxItem checked={lines} onCheckedChange={setLines}>\n      Line numbers\n    </Menu.CheckboxItem>\n    <Menu.CheckboxItem checked={comments} onCheckedChange={setComments}>\n      Comments\n    </Menu.CheckboxItem>\n  </Menu.Content>\n</Menu>',
    },
  },
  radio: {
    title: { ru: 'Одиночный выбор', en: 'Single choice' },
    description: {
      ru: 'В группе отмечен один вариант. После выбора меню закрывается. Для ввода значения в форме используйте Select.',
      en: 'One item in the group is checked. Selecting it closes the menu. Use Select for a form value.',
    },
    example: {
      ru: "<Menu>\n  <Menu.Trigger>\n    <Button>Масштаб</Button>\n  </Menu.Trigger>\n  <Menu.Content>\n    <Menu.RadioGroup value={zoom} onValueChange={setZoom}>\n      {['75%', '100%', '125%'].map(value => (\n        <Menu.RadioItem key={value} value={value}>{value}</Menu.RadioItem>\n      ))}\n    </Menu.RadioGroup>\n  </Menu.Content>\n</Menu>",
      en: "<Menu>\n  <Menu.Trigger>\n    <Button>Zoom</Button>\n  </Menu.Trigger>\n  <Menu.Content>\n    <Menu.RadioGroup value={zoom} onValueChange={setZoom}>\n      {['75%', '100%', '125%'].map(value => (\n        <Menu.RadioItem key={value} value={value}>{value}</Menu.RadioItem>\n      ))}\n    </Menu.RadioGroup>\n  </Menu.Content>\n</Menu>",
    },
  },
  sections: {
    title: { ru: 'Вложенные разделы', en: 'Nested sections' },
    description: {
      ru: 'Раздел открывает дочерние команды в том же окне. Войдите в «Файл», затем в «Форматы» нажатием Enter или стрелки вправо. Стрелка влево и Escape возвращают на исходный пункт. На верхнем уровне Escape закрывает меню. При повторном открытии видны корневые команды.',
      en: 'A section replaces the commands in the same window. Press Enter or Right Arrow to open File, then Formats. Left Arrow and Escape return to the original item. At the top level, Escape closes the menu. Reopening starts at the root.',
    },
    example: {
      ru: '<Menu>\n  <Menu.Trigger>\n    <Button>Документ</Button>\n  </Menu.Trigger>\n  <Menu.Content backLabel={title => \'Назад из раздела \' + title}>\n    <Menu.Section id="file" title="Файл">\n      <Menu.Section id="formats" title="Форматы">\n        <Menu.Item onSelect={savePdf}>PDF</Menu.Item>\n        <Menu.Item onSelect={saveCsv}>CSV</Menu.Item>\n      </Menu.Section>\n    </Menu.Section>\n    <Menu.Item onSelect={copyDocument}>Создать копию</Menu.Item>\n  </Menu.Content>\n</Menu>',
      en: '<Menu>\n  <Menu.Trigger>\n    <Button>Document</Button>\n  </Menu.Trigger>\n  <Menu.Content backLabel={title => \'Back from \' + title}>\n    <Menu.Section id="file" title="File">\n      <Menu.Section id="formats" title="Formats">\n        <Menu.Item onSelect={savePdf}>PDF</Menu.Item>\n        <Menu.Item onSelect={saveCsv}>CSV</Menu.Item>\n      </Menu.Section>\n    </Menu.Section>\n    <Menu.Item onSelect={copyDocument}>Make a copy</Menu.Item>\n  </Menu.Content>\n</Menu>',
    },
  },
  changes: {
    title: { ru: 'Обновление разделов', en: 'Section changes' },
    description: {
      ru: 'Если открытый раздел исчез, переместился или стал недоступен, меню возвращается к ближайшему доступному уровню. В «Избранном» открепите последний документ. Фокус перейдёт к команде «Закрепить отчёт». Повторное закрепление вернёт раздел без автоматического входа в него.',
      en: 'When the current section disappears, moves or becomes disabled, the menu returns to the nearest available level. Unpin the last document in Favorites. Focus moves to Pin report. Pinning it again restores the section without entering it.',
    },
    example: {
      ru: 'function Favorites() {\n  const [pinned, setPinned] = useState(true)\n  return (\n    <Menu>\n      <Menu.Trigger>\n        <Button>Документ</Button>\n      </Menu.Trigger>\n      <Menu.Content>\n        {pinned && (\n          <Menu.Section id="favorites" title="Избранное">\n            <Menu.Item closeOnSelect={false} onSelect={() => setPinned(false)}>\n              Открепить отчёт\n            </Menu.Item>\n          </Menu.Section>\n        )}\n        <Menu.Item disabled={pinned} closeOnSelect={false} onSelect={() => setPinned(true)}>\n          Закрепить отчёт\n        </Menu.Item>\n      </Menu.Content>\n    </Menu>\n  )\n}',
      en: 'function Favorites() {\n  const [pinned, setPinned] = useState(true)\n  return (\n    <Menu>\n      <Menu.Trigger>\n        <Button>Document</Button>\n      </Menu.Trigger>\n      <Menu.Content>\n        {pinned && (\n          <Menu.Section id="favorites" title="Favorites">\n            <Menu.Item closeOnSelect={false} onSelect={() => setPinned(false)}>\n              Unpin report\n            </Menu.Item>\n          </Menu.Section>\n        )}\n        <Menu.Item disabled={pinned} closeOnSelect={false} onSelect={() => setPinned(true)}>\n          Pin report\n        </Menu.Item>\n      </Menu.Content>\n    </Menu>\n  )\n}',
    },
  },
  focusReturn: {
    title: { ru: 'Возврат фокуса', en: 'Focus return' },
    description: {
      ru: 'Откройте меню и прокрутите документ. Когда кнопка полностью скроется, меню закроется и фокус останется в области прокрутки. Вернитесь к началу и выберите «В архив». Кнопка меню станет недоступной, поэтому фокус перейдёт на «Вернуть из архива».',
      en: 'Open the menu and scroll the document. When the trigger leaves view, the menu closes and focus moves to the scroll area. Scroll back and choose Archive. The trigger becomes disabled, so focus moves to Restore.',
    },
    example: {
      ru: 'function DocumentActions({ paragraphs }: { paragraphs: string[] }) {\n  const [archived, setArchived] = useState(false)\n  return (\n    <div role="region" aria-label="Отчёт" tabIndex={0} style={{ maxHeight: 160, overflow: \'auto\', padding: 8 }}>\n      <div style={{ display: \'flex\', gap: 8 }}>\n        <Menu>\n          <Menu.Trigger>\n            <Button disabled={archived}>Документ</Button>\n          </Menu.Trigger>\n          <Menu.Content>\n            <Menu.Item onSelect={() => setArchived(true)}>В архив</Menu.Item>\n          </Menu.Content>\n        </Menu>\n        {archived && <Button onClick={() => setArchived(false)}>Вернуть из архива</Button>}\n      </div>\n      {paragraphs.map(text => <p key={text}>{text}</p>)}\n    </div>\n  )\n}',
      en: 'function DocumentActions({ paragraphs }: { paragraphs: string[] }) {\n  const [archived, setArchived] = useState(false)\n  return (\n    <div role="region" aria-label="Report" tabIndex={0} style={{ maxHeight: 160, overflow: \'auto\', padding: 8 }}>\n      <div style={{ display: \'flex\', gap: 8 }}>\n        <Menu>\n          <Menu.Trigger>\n            <Button disabled={archived}>Document</Button>\n          </Menu.Trigger>\n          <Menu.Content>\n            <Menu.Item onSelect={() => setArchived(true)}>Archive</Menu.Item>\n          </Menu.Content>\n        </Menu>\n        {archived && <Button onClick={() => setArchived(false)}>Restore</Button>}\n      </div>\n      {paragraphs.map(text => <p key={text}>{text}</p>)}\n    </div>\n  )\n}',
    },
  },
  loading: {
    title: { ru: 'Загрузка раздела', en: 'Loading a section' },
    description: {
      ru: 'Пока команды загружаются, можно вернуться к остальным пунктам. В примере первая загрузка шаблонов завершается ошибкой. Выберите «Повторить», чтобы открыть список. Без onRetry сообщение об ошибке остаётся обычным текстом.',
      en: 'You can return to other commands while a section loads. The first request for templates fails in this example. Choose Retry to load the list. Without onRetry the error appears as plain text.',
    },
    example: {
      ru: '<Menu>\n  <Menu.Trigger>\n    <Button>Документ</Button>\n  </Menu.Trigger>\n  <Menu.Content backLabel={title => \'Назад из раздела \' + title}>\n    <Menu.Section\n      id="templates"\n      title="Шаблоны"\n      loadingState={loadingState}\n      loadErrorMessage="Не удалось загрузить шаблоны"\n      retryLabel="Повторить"\n      onOpenChange={open => open ? loadTemplates() : cancelLoading()}\n      onRetry={loadTemplates}\n    >\n      <Menu.Item onSelect={createReport}>Отчёт</Menu.Item>\n    </Menu.Section>\n    <Menu.Item onSelect={copyDocument}>Создать копию</Menu.Item>\n  </Menu.Content>\n</Menu>',
      en: '<Menu>\n  <Menu.Trigger>\n    <Button>Document</Button>\n  </Menu.Trigger>\n  <Menu.Content backLabel={title => \'Back from \' + title}>\n    <Menu.Section\n      id="templates"\n      title="Templates"\n      loadingState={loadingState}\n      loadErrorMessage="Could not load templates"\n      retryLabel="Retry"\n      onOpenChange={open => open ? loadTemplates() : cancelLoading()}\n      onRetry={loadTemplates}\n    >\n      <Menu.Item onSelect={createReport}>Report</Menu.Item>\n    </Menu.Section>\n    <Menu.Item onSelect={copyDocument}>Make a copy</Menu.Item>\n  </Menu.Content>\n</Menu>',
    },
  },
  actions: {
    title: { ru: 'Выполнение команды', en: 'Running a command' },
    description: {
      ru: 'Пока готовится файл, приложение показывает индикатор в `end` и блокирует повторный запуск. Передайте `closeOnSelect={false}`, чтобы оставить меню открытым. Закрытие меню не отменяет запрос.',
      en: 'While the file is being prepared, the app shows an indicator in `end` and prevents duplicate requests. Set `closeOnSelect={false}` to keep the menu open. Dismissing it does not cancel the request.',
    },
    example: {
      ru: '<Menu>\n  <Menu.Trigger>\n    <Button>Документ</Button>\n  </Menu.Trigger>\n  <Menu.Content>\n    <Menu.Item\n      disabled={loading}\n      closeOnSelect={false}\n      onSelect={download}\n      end={loading ? <Spinner /> : undefined}\n    >\n      Скачать\n    </Menu.Item>\n    <Menu.Item disabled onSelect={printDocument}>Напечатать</Menu.Item>\n  </Menu.Content>\n</Menu>',
      en: '<Menu>\n  <Menu.Trigger>\n    <Button>Document</Button>\n  </Menu.Trigger>\n  <Menu.Content>\n    <Menu.Item\n      disabled={loading}\n      closeOnSelect={false}\n      onSelect={download}\n      end={loading ? <Spinner /> : undefined}\n    >\n      Download\n    </Menu.Item>\n    <Menu.Item disabled onSelect={printDocument}>Print</Menu.Item>\n  </Menu.Content>\n</Menu>',
    },
  },
} satisfies DocsStates

const row = {
  children: ['Текст команды или настройки', 'Command or setting label'],
  start: ['Содержимое перед подписью', 'Content before the label'],
  end: ['Содержимое после подписи', 'Content after the label'],
  disabled: ['Запретить активацию', 'Prevent activation', 'false'],
  closeOnSelect: ['Закрыть после активации', 'Close after activation', 'true'],
} as const
export const api = {
  Menu: {
    children: ['Кнопка и меню', 'Trigger and menu'],
    open: ['Управляемая видимость', 'Controlled visibility'],
    defaultOpen: ['Открыть при первом показе', 'Initially open', 'false'],
    onOpenChange: [
      'Запрос на изменение видимости',
      'Visibility change request',
    ],
  },
  MenuTrigger: { children: ['Одна кнопка открытия', 'One trigger button'] },
  MenuSection: {
    id: [
      'Уникальный идентификатор раздела в меню.',
      'Unique section ID within the menu.',
    ],
    title: [
      'Название раздела и команды входа.',
      'Label of the section and its trigger.',
    ],
    start: row.start,
    disabled: row.disabled,
    children: [
      'Пункты, группы и вложенные разделы.',
      'Items, groups and nested sections.',
    ],
    loadingState: [
      'Состояние загрузки команд.',
      'Loading state of the section commands.',
      'idle',
    ],
    loadErrorMessage: [
      'Заголовок ошибки загрузки раздела.',
      'Section load error title.',
    ],
    retryLabel: ['Подпись кнопки повтора.', 'Retry button label.', 'Retry'],
    onRetry: ['Повторить загрузку раздела.', 'Retry loading this section.'],
    onOpenChange: [
      'Сообщает о входе и выходе, в том числе при закрытии меню.',
      'Reports entry and exit, including when the menu closes.',
    ],
  },
  MenuContent: {
    backLabel: [
      'Заменяет стандартное имя команды «Назад из раздела …».',
      'Overrides the default “Back from …” label.',
    ],
    children: ['Пункты, группы и разделители', 'Items, groups and separators'],
  },
  MenuGroup: {
    label: ['Заголовок группы', 'Group label'],
    children: ['Связанные пункты', 'Related items'],
  },
  MenuItem: {
    ...row,
    danger: [
      'Выделить опасное действие',
      'Emphasize a destructive action',
      'false',
    ],
    onSelect: ['Выполнить команду', 'Run the command'],
  },
  MenuCheckboxItem: {
    ...row,
    checked: ['Состояние флажка', 'Checked state'],
    onCheckedChange: ['Новое состояние', 'Next checked state'],
    closeOnSelect: [
      'Закрыть после переключения',
      'Close after toggling',
      'false',
    ],
  },
  MenuRadioGroup: {
    value: ['Выбранное значение', 'Selected value'],
    onValueChange: ['Запрос на выбор значения', 'Selection change request'],
    children: ['Пункты Menu.RadioItem', 'Menu.RadioItem elements'],
  },
  MenuRadioItem: { ...row, value: ['Значение пункта', 'Item value'] },
} satisfies ApiSections
