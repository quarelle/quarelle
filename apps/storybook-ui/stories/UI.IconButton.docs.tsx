import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsStates, DocsTranslation } from './DocsText'
import markdown from '../../../docs/ui-kit/components/IconButton.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

const favoriteExample = (label: string, options = '') => `<IconButton
  label="${label}"
  active={active}
  aria-pressed={active}
  onClick={() => setActive(value => !value)}${options}
>
  <Star size={16} />
</IconButton>`

const example = (label: string, options?: string) => (
  <Source
    language="tsx"
    code={`import { Star } from 'lucide-react'
import { IconButton } from '@quarelle/ui'

${favoriteExample(label, options)}`}
  />
)

const variantCode = (label: string) =>
  example(label, '\n  variant="overlay"\n  shape="square"\n  size="compact"')

export const iconButtonDocs = {
  accessibilityText: {
    ru: guide.description('Доступность'),
    en: 'Choose a `Button` with a visible label if the icon is hard to recognize on its own.',
  },
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'An icon button triggers an action without a visible label and shows the action name in a tooltip.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: example('Add to favorites'),
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: variantCode('Add to favorites'),
  },
  variants: guide.variants,
  ghost: {
    ru: 'Прозрачный фон подходит для панели инструментов или строки, где для кнопки уже отведено место. Это вариант по умолчанию.',
    en: 'The default transparent background works in a toolbar or row with dedicated space for the button.',
  },
  outline: {
    ru: 'Рамка обозначает границы кнопки и выделяет её среди соседних действий.',
    en: 'A border defines the button’s edges and sets it apart from nearby actions.',
  },
  overlay: {
    ru: 'Фон и тень отделяют значок от текста или изображения, поверх которого появляется кнопка.',
    en: 'A solid background and shadow keep the icon legible over text or an image.',
  },
  shape: {
    ru: 'Для кнопок в строках и заголовках подойдёт круглая форма (`circle`), для панелей — квадрат со скруглёнными углами (`square`). По умолчанию размер кнопки составляет 32 px, значка — 16 px. У `compact` кнопка занимает 24 px, а значок — 14 px. Для простого действия внутри тега используйте `xs`. Кнопка 20 px со значком 12 px сохраняет область нажатия 24 × 24 px.',
    en: 'Use `circle` in rows and headers and the rounded `square` in panels. The default 32 px button has a 16 px icon. The `compact` size pairs a 24 px button with a 14 px icon. For a simple action inside a tag, use `xs`. Its 20 px button and 12 px icon keep a 24 × 24 px hit target.',
  },
} satisfies Record<string, DocsTranslation>

const activeIconExample = (label: string) =>
  favoriteExample(
    label,
    '\n  activeIcon={<Star size={16} fill="currentColor" />}\n  indicator={false}',
  )

const countExample = (label: string) => `import { Funnel } from 'lucide-react'

<IconButton
  label={\`${label}\${filterCount}\${filterCount > 99 ? " · 99+" : ""}\`}
  tooltip={\`${label}\${filterCount}\`}
  active={filterCount > 0}
  count={filterCount}
  onClick={openFilters}
>
  <Funnel />
</IconButton>`

const draftExample = (
  label: string,
  defaultLabel: string,
) => `import { SlidersHorizontal } from 'lucide-react'

<IconButton
  label={hasDraft ? '${label}' : '${defaultLabel}'}
  draft={hasDraft}
  onClick={openSettings}
>
  <SlidersHorizontal />
</IconButton>`

const errorCountExample = (
  label: string,
) => `import { CircleAlert } from 'lucide-react'

<IconButton
  label={\`${label}\${errorCount}\${errorCount > 99 ? " · 99+" : ""}\`}
  tooltip={\`${label}\${errorCount}\`}
  active={errorCount > 0}
  indicatorTone="error"
  count={errorCount}
  onClick={openLog}
>
  <CircleAlert />
</IconButton>`

const dangerExample = (label: string) => `import { Undo2 } from 'lucide-react'

<IconButton variant="overlay" label="${label}" tone="danger" onClick={requestDiscard}>
  <Undo2 />
</IconButton>`

const pendingExample = (
  label: string,
) => `import { Download } from 'lucide-react'

<IconButton label="${label}" pending={exporting} onClick={handleExport}>
  <Download />
</IconButton>`

const busyExample = (label: string) => `import { Download } from 'lucide-react'

<IconButton label="${label}" aria-busy={exporting} onClick={openExportPanel}>
  <Download />
</IconButton>`

const disabledExample = (
  label: string,
  selectionLabel: string,
) => `import { Download } from 'lucide-react'

const reasonId = useId()
const reason = '${label}'
const disabled = selectedCount === 0

return (
  <>
    <IconButton
      label="${selectionLabel}"
      disabled={disabled}
      tooltipWhenDisabled
      tooltip={disabled ? reason : undefined}
      aria-describedby={disabled ? reasonId : undefined}
      onClick={exportSelected}
    >
      <Download />
    </IconButton>
    {disabled && <span hidden id={reasonId}>{reason}</span>}
  </>
)`

const longLabelExample = (action: string) => `const fileId = useId()
const label = '${action}'

return (
  <>
    <IconButton
      label={label}
      tooltip={label + ' — ' + fileName}
      aria-describedby={fileId}
      active={active}
      aria-pressed={active}
      onClick={() => setActive(value => !value)}
    >
      <Star size={16} />
    </IconButton>
    <span id={fileId} hidden>{fileName}</span>
  </>
)`

export const states = {
  longLabel: guide.state({
    title: { ru: 'Длинное имя и подсказка', en: 'Long names and tooltips' },
    description:
      'When several buttons perform the same action, name the report each button affects. Long names wrap in the tooltip. If the file name is supplementary, keep the command in `label`, include the file name in `tooltip`, and associate it with the button using `aria-describedby`.',
    example: longLabelExample('Add report to favorites'),
  }),
  keyboard: guide.state({
    title: { ru: 'Доступное имя и фокус', en: 'Accessible name and focus' },
    description:
      'The `label` prop supplies the accessible name and default tooltip. Use `tooltip` for a longer explanation. Keyboard focus reveals the tooltip. Enter and Space activate the button. For a toggle, update `aria-pressed`.',
    example:
      '<IconButton\n  label="Add to favorites"\n  tooltip="Save to favorites for quick access"\n  active={active}\n  aria-pressed={active}\n  onClick={() => setActive(value => !value)}\n>\n  <Star size={16} />\n</IconButton>',
  }),
  active: guide.state({
    title: { ru: 'Активное состояние', en: 'Active state' },
    description:
      'The dot beside the star shows that the item is in favorites. Use the same state for `active` and `aria-pressed`.',
    example: favoriteExample('Add to favorites'),
  }),
  activeIcon: guide.state({
    title: { ru: 'Смена значка при включении', en: 'Changing the active icon' },
    description:
      'When the icon itself conveys the state, set `activeIcon` and hide the dot with `indicator={false}`. Keep the accessible name stable as the state changes.',
    example: activeIconExample('Add to favorites'),
  }),
  count: guide.state({
    title: { ru: 'Счётчик', en: 'Count badge' },
    description:
      'A positive `count` replaces the dot on an active button. When the badge reads “99+”, show the exact count in the tooltip and include both values in the accessible name.',
    example: countExample('Active filters: '),
  }),
  draft: guide.state({
    title: { ru: 'Неприменённые изменения', en: 'Unapplied changes' },
    description:
      'A draft dot marks unapplied changes. When both `active` and `draft` are set, the active indicator takes precedence.',
    example: draftExample('Settings with unapplied changes', 'Settings'),
  }),
  errorCount: guide.state({
    title: { ru: 'Счётчик ошибок', en: 'Error count' },
    description:
      'Use `indicatorTone="error"` for an error count. The badge draws attention to errors. Explain what went wrong next to the affected data or in the error log.',
    example: errorCountExample('Errors in log: '),
  }),
  danger: guide.state({
    title: { ru: 'Опасные действия', en: 'Destructive actions' },
    description:
      'For destructive actions, set `tone="danger"` and describe the consequence in `label`. Use a text button that names the action for confirmation. Show progress on the confirmation button. Ghost and Overlay use a red icon. Outline also has a red border. All three variants get a red tint on hover. The Overlay shadow stays neutral. The spinner keeps its usual color.',
    example: dangerExample('Discard changes'),
  }),
  pending: guide.state({
    title: {
      ru: 'Блокировка повторного запуска',
      en: 'Preventing duplicate actions',
    },
    description:
      'During a request, `pending` prevents duplicate actions and keeps focus on the button. The button exposes `aria-busy` while the action runs and `aria-disabled` to indicate that another press is blocked. A spinner replaces the icon and the active indicator. Clear `pending` when the request settles. If it fails, explain why and allow a retry.',
    example: pendingExample('Export report'),
  }),
  busy: guide.state({
    title: { ru: 'Фоновая операция', en: 'Background work' },
    description:
      'With `aria-busy`, the button stays actionable. Hover or focus it with the keyboard to reveal the icon in place of the spinner. You can open the export panel while the report is being prepared.',
    example: busyExample('Open export panel'),
  }),
  disabled: guide.state({
    title: { ru: 'Недоступное действие', en: 'Disabled action' },
    description:
      'Tab normally skips a disabled button. `tooltipWhenDisabled` allows focus and displays the tooltip. The action stays disabled, including when the button opens a menu. Connect the explanation using `aria-describedby`.',
    example: disabledExample('Select at least one row', 'Export selected rows'),
  }),
} satisfies DocsStates

export const api = uiPages.IconButton
