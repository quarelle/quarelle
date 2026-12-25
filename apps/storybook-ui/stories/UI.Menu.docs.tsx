import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsTranslation, DocsStates } from './DocsText'
import markdown from '../../../docs/ui-kit/components/Menu.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const menuDocs = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'Menu opens a list of commands and settings for the current object.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example(guide.usage.ru)} />,
    en: (
      <Source
        language="tsx"
        code={guide.example(guide.usage.ru, [
          ['Документ', 'Document'],
          ['Создать копию', 'Make a copy'],
          ['Напечатать', 'Print'],
        ])}
      />
    ),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'A command performs an action, a checkbox toggles a setting and a radio group allows one choice. Use `Menu.Group` for related items and `Menu.Separator` to separate a command without a heading. The `danger` prop changes the item color. For permanent deletion, close the menu and ask for confirmation in the application.',
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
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
  longLabel: guide.state({
    title: { ru: 'Длинные команды', en: 'Long commands' },
    description:
      'Keep the entire command visible. When it wraps, clicking any line performs the same action.',
    example:
      '<Menu>\n  <Menu.Trigger><Button>Display</Button></Menu.Trigger>\n  <Menu.Content>\n    <Menu.CheckboxItem checked={changes} onCheckedChange={setChanges}>\n      Highlight changes made since you last viewed the document\n    </Menu.CheckboxItem>\n  </Menu.Content>\n</Menu>',
  }),

  keyboard: guide.state({
    title: { ru: 'Клавиатура', en: 'Keyboard' },
    description:
      'Enter opens the menu. Move with the up and down arrows or type the first letters of a command. Escape returns focus to the button.',
    example:
      '<Menu>\n  <Menu.Trigger>\n    <Button>Document</Button>\n  </Menu.Trigger>\n  <Menu.Content>\n    <Menu.Item onSelect={copyDocument}>Make a copy</Menu.Item>\n    <Menu.Item onSelect={printDocument}>Print</Menu.Item>\n    <Menu.Separator />\n    <Menu.Item danger onSelect={confirmDeletion}>Delete</Menu.Item>\n  </Menu.Content>\n</Menu>',
  }),
  checkboxes: guide.state({
    title: { ru: 'Независимые настройки', en: 'Independent settings' },
    description:
      'Click or press Space to toggle a setting. The menu stays open so you can change several settings in a row.',
    example:
      '<Menu>\n  <Menu.Trigger>\n    <Button>Display</Button>\n  </Menu.Trigger>\n  <Menu.Content>\n    <Menu.CheckboxItem checked={lines} onCheckedChange={setLines}>\n      Line numbers\n    </Menu.CheckboxItem>\n    <Menu.CheckboxItem checked={comments} onCheckedChange={setComments}>\n      Comments\n    </Menu.CheckboxItem>\n  </Menu.Content>\n</Menu>',
  }),
  radio: guide.state({
    title: { ru: 'Одиночный выбор', en: 'Single choice' },
    description:
      'One item in the group is checked. Selecting it closes the menu. Use Select for a form value.',
    example:
      "<Menu>\n  <Menu.Trigger>\n    <Button>Zoom</Button>\n  </Menu.Trigger>\n  <Menu.Content>\n    <Menu.RadioGroup value={zoom} onValueChange={setZoom}>\n      {['75%', '100%', '125%'].map(value => (\n        <Menu.RadioItem key={value} value={value}>{value}</Menu.RadioItem>\n      ))}\n    </Menu.RadioGroup>\n  </Menu.Content>\n</Menu>",
  }),
  sections: guide.state({
    title: { ru: 'Вложенные разделы', en: 'Nested sections' },
    description:
      'A section replaces the commands in the same window. Press Enter or Right Arrow to open File, then Formats. Left Arrow and Escape return to the original item. At the top level, Escape closes the menu. Reopening starts at the root.',
    example:
      '<Menu>\n  <Menu.Trigger>\n    <Button>Document</Button>\n  </Menu.Trigger>\n  <Menu.Content backLabel={title => \'Back from \' + title}>\n    <Menu.Section id="file" title="File">\n      <Menu.Section id="formats" title="Formats">\n        <Menu.Item onSelect={savePdf}>PDF</Menu.Item>\n        <Menu.Item onSelect={saveCsv}>CSV</Menu.Item>\n      </Menu.Section>\n    </Menu.Section>\n    <Menu.Item onSelect={copyDocument}>Make a copy</Menu.Item>\n  </Menu.Content>\n</Menu>',
  }),
  changes: guide.state({
    title: { ru: 'Обновление разделов', en: 'Section changes' },
    description:
      'When the current section disappears, moves or becomes disabled, the menu returns to the nearest available level. Unpin the last document in Favorites. Focus moves to Pin report. Pinning it again restores the section without entering it.',
    example:
      'function Favorites() {\n  const [pinned, setPinned] = useState(true)\n  return (\n    <Menu>\n      <Menu.Trigger>\n        <Button>Document</Button>\n      </Menu.Trigger>\n      <Menu.Content>\n        {pinned && (\n          <Menu.Section id="favorites" title="Favorites">\n            <Menu.Item closeOnSelect={false} onSelect={() => setPinned(false)}>\n              Unpin report\n            </Menu.Item>\n          </Menu.Section>\n        )}\n        <Menu.Item disabled={pinned} closeOnSelect={false} onSelect={() => setPinned(true)}>\n          Pin report\n        </Menu.Item>\n      </Menu.Content>\n    </Menu>\n  )\n}',
  }),
  focusReturn: guide.state({
    title: { ru: 'Возврат фокуса', en: 'Focus return' },
    description:
      'Open the menu and scroll the document. When the trigger leaves view, the menu closes and focus moves to the scroll area. Scroll back and choose Archive. The trigger becomes disabled, so focus moves to Restore.',
    example:
      'function DocumentActions({ paragraphs }: { paragraphs: string[] }) {\n  const [archived, setArchived] = useState(false)\n  return (\n    <div role="region" aria-label="Report" tabIndex={0} style={{ maxHeight: 160, overflow: \'auto\', padding: 8 }}>\n      <div style={{ display: \'flex\', gap: 8 }}>\n        <Menu>\n          <Menu.Trigger>\n            <Button disabled={archived}>Document</Button>\n          </Menu.Trigger>\n          <Menu.Content>\n            <Menu.Item onSelect={() => setArchived(true)}>Archive</Menu.Item>\n          </Menu.Content>\n        </Menu>\n        {archived && <Button onClick={() => setArchived(false)}>Restore</Button>}\n      </div>\n      {paragraphs.map(text => <p key={text}>{text}</p>)}\n    </div>\n  )\n}',
  }),
  loading: guide.state({
    title: { ru: 'Загрузка раздела', en: 'Loading a section' },
    description:
      'You can return to other commands while a section loads. The first request for templates fails in this example. Choose Retry to load the list. Without onRetry the error appears as plain text.',
    example:
      '<Menu>\n  <Menu.Trigger>\n    <Button>Document</Button>\n  </Menu.Trigger>\n  <Menu.Content backLabel={title => \'Back from \' + title}>\n    <Menu.Section\n      id="templates"\n      title="Templates"\n      loadingState={loadingState}\n      loadErrorMessage="Could not load templates"\n      retryLabel="Retry"\n      onOpenChange={open => open ? loadTemplates() : cancelLoading()}\n      onRetry={loadTemplates}\n    >\n      <Menu.Item onSelect={createReport}>Report</Menu.Item>\n    </Menu.Section>\n    <Menu.Item onSelect={copyDocument}>Make a copy</Menu.Item>\n  </Menu.Content>\n</Menu>',
  }),
  actions: guide.state({
    title: { ru: 'Выполнение команды', en: 'Running a command' },
    description:
      'While the file is being prepared, the app shows an indicator in `end` and prevents duplicate requests. Set `closeOnSelect={false}` to keep the menu open. Dismissing it does not cancel the request.',
    example:
      '<Menu>\n  <Menu.Trigger>\n    <Button>Document</Button>\n  </Menu.Trigger>\n  <Menu.Content>\n    <Menu.Item\n      disabled={loading}\n      closeOnSelect={false}\n      onSelect={download}\n      end={loading ? <Spinner /> : undefined}\n    >\n      Download\n    </Menu.Item>\n    <Menu.Item disabled onSelect={printDocument}>Print</Menu.Item>\n  </Menu.Content>\n</Menu>',
  }),
} satisfies DocsStates

export const api = uiPages.Menu
