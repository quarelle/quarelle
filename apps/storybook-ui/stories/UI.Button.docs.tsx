import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsStates, DocsTranslation } from './DocsText'
import markdown from '../../../docs/ui-kit/components/Button.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

const code = (snippet: string) => <Source language="tsx" code={snippet} />

const usage = (label: string) =>
  code(`import { Button } from '@quarelle/ui'

<Button onClick={handleSave}>${label}</Button>`)

const variants = (save: string) =>
  code(`<>
  <Button variant="outline" onClick={handleSave}>${save}</Button>
  <Button variant="ghost" onClick={handleSave}>${save}</Button>
  <Button variant="overlay" onClick={handleSave}>${save}</Button>
</>`)

const hierarchy = (
  publish: string,
  draft: string,
  previous: string,
  next: string,
) =>
  code(`<>
  <div>
    <Button onClick={publishDocument}>${publish}</Button>
    <Button variant="ghost" onClick={saveDraft}>${draft}</Button>
  </div>
  <div>
    <Button variant="ghost" disabled={page === 1} onClick={() => setPage(page - 1)}>
      ${previous}
    </Button>
    <Button variant="ghost" disabled={page === 5} onClick={() => setPage(page + 1)}>
      ${next}
    </Button>
  </div>
</>`)

const composition = (retry: string) =>
  code(`import { RotateCw } from 'lucide-react'
import { Button } from '@quarelle/ui'

<Button
  start={<RotateCw width={16} height={16} aria-hidden />}
  end={count > 0 ? \`(\${count})\` : null}
  onClick={retryUploads}
>
  ${retry}
</Button>`)

const longLabel = (label: string) =>
  code(`<div style={{ maxWidth: 184 }}>
  <Button onClick={saveSeries} pending={saving} start={<Save aria-hidden />}>
    ${label}
  </Button>
</div>`)

const links = (home: string, reference: string) =>
  code(`<>
  <Button href="https://developer.mozilla.org/" target="_top">
    ${home}
  </Button>
  <Button
    href="https://developer.mozilla.org/en-US/docs/Web/HTML"
    target="_blank"
    rel="noopener"
    end={<span aria-hidden>↗</span>}
  >
    ${reference}
  </Button>
</>`)

export const buttonDocs = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'A button triggers an action, such as submitting a form, saving changes or opening a dialog.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: usage('Save'),
  },
  variants: guide.variants,
  outline: {
    ru: (
      <>
        <strong>Outline</strong> выделяет основное действие рамкой. Это вариант
        по умолчанию.
      </>
    ),
    en: (
      <>
        <strong>Outline</strong> highlights the primary action in a group. This
        is the default variant.
      </>
    ),
  },
  ghost: {
    ru: (
      <>
        <strong>Ghost</strong> убирает рамку и подходит для второстепенных
        действий.
      </>
    ),
    en: (
      <>
        <strong>Ghost</strong> removes the border for secondary actions.
      </>
    ),
  },
  overlay: {
    ru: (
      <>
        <strong>Overlay</strong>. Непрозрачный фон и тень отделяют кнопку от
        текста или изображения под ней.
      </>
    ),
    en: (
      <>
        <strong>Overlay</strong>. An opaque background and shadow keep the
        button visible over text or images.
      </>
    ),
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: variants('Save'),
  },
  hierarchy: { ru: 'Иерархия действий', en: 'Action hierarchy' },
  priority: {
    ru: 'В пределах одной задачи выделяйте рамкой не более одной команды. Если цель — опубликовать документ, сохранение черновика остаётся альтернативой. При просмотре страниц оба направления равнозначны, поэтому обе кнопки можно оставить без рамки.',
    en: 'Give at most one action per task an outline. When the goal is to publish a document, saving a draft is a secondary action. When browsing pages, both directions are equally important, so both buttons can use Ghost.',
  },
  hierarchyCode: {
    ru: <Source language="tsx" code={guide.example('Иерархия действий')} />,
    en: hierarchy('Publish', 'Save draft', 'Previous', 'Next'),
  },
  composition: { ru: 'Композиция', en: 'Composition' },
  contentText: {
    ru: (
      <>
        Подпись можно дополнить иконкой, индикатором или текстом.{' '}
        <code>start</code> размещает элемент перед подписью, <code>end</code> —
        после неё. Не вкладывайте ссылки и кнопки. Для действия без подписи
        выберите <code>IconButton</code>.
      </>
    ),
    en: (
      <>
        Add an icon, indicator or text before the label with <code>start</code>{' '}
        or after it with <code>end</code>. Do not nest links or buttons. For an
        icon alone, choose <code>IconButton</code>.
      </>
    ),
  },
  compositionCode: {
    ru: <Source language="tsx" code={guide.example('Композиция')} />,
    en: composition('Retry'),
  },
  behavior: { ru: 'Поведение', en: 'Behavior' },
  longLabel: { ru: 'Длинная подпись', en: 'Long label' },
  wrapping: {
    ru: guide.description('Длинная подпись'),
    en: 'Buttons and links styled as buttons size to their content. Let whole buttons move to the next line when space is tight. The label wraps only when the button or its container limits the available width.',
  },
  wrappingCode: {
    ru: <Source language="tsx" code={guide.example('Длинная подпись')} />,
    en: longLabel('Save changes to all meetings'),
  },
  links: { ru: 'Навигация', en: 'Navigation' },
  navigation: {
    ru: (
      <>
        С <code>href</code> компонент выводит ссылку с оформлением кнопки. В
        этом режиме недоступны <code>disabled</code> и <code>pending</code>. Для
        ссылок внутри текста подойдёт TextLink.
      </>
    ),
    en: (
      <>
        With <code>href</code>, Button renders a link styled as a button. Links
        do not support <code>disabled</code> or <code>pending</code>. Choose
        TextLink for inline links.
      </>
    ),
  },
  linkExamples: {
    ru: <Source language="tsx" code={guide.example('Навигация')} />,
    en: links('Open MDN', 'Open HTML reference in a new tab'),
  },
  asyncActions: { ru: 'Асинхронные действия', en: 'Asynchronous actions' },
  asyncText: {
    ru: guide.description('Асинхронные действия'),
    en: 'The application controls the loading indicator. Choose a mode based on whether the button should remain actionable.',
  },
  mode: { ru: 'Режим', en: 'Mode' },
  indicator: { ru: 'Индикация', en: 'Indicator' },
  activation: { ru: 'Повторное нажатие', en: 'Repeated activation' },
  spinner: { ru: 'Спиннер вместо содержимого', en: 'Spinner replaces content' },
  busyIndicator: { ru: 'Спиннер в покое', en: 'Spinner at rest' },
  blocked: { ru: 'Игнорируется', en: 'Ignored' },
  allowed: { ru: 'Вызывает обработчик', en: 'Calls the handler' },
  accessibility: { ru: 'Доступность', en: 'Accessibility' },
  keyboard: {
    ru: (
      <>
        Клавиша <kbd>Tab</kbd> переводит фокус на кнопку. <kbd>Enter</kbd> и{' '}
        <kbd>Пробел</kbd> запускают действие. Ссылку открывает <kbd>Enter</kbd>.
      </>
    ),
    en: (
      <>
        <kbd>Tab</kbd> moves focus to the button. <kbd>Enter</kbd> and{' '}
        <kbd>Space</kbd> activate it. Press <kbd>Enter</kbd> to follow a link.
      </>
    ),
  },
  accessibleName: {
    ru: (
      <>
        Подпись задаёт доступное имя. Скройте декоративные иконки от
        скринридеров с помощью <code>aria-hidden</code>.
      </>
    ),
    en: (
      <>
        The visible label provides the accessible name. Hide decorative icons
        from screen readers with <code>aria-hidden</code>.
      </>
    ),
  },
  keyboardCode: {
    ru: <Source language="tsx" code={guide.example('Доступность')} />,
    en: code('<Button onClick={addRow}>Add row</Button>'),
  },
} satisfies Record<string, DocsTranslation>

const dangerExample = (
  label: string,
) => `<Button variant="overlay" tone="danger" onClick={requestRowDeletion}>
  ${label}
</Button>`

const pendingExample = (
  label: string,
) => `<Button pending={isExporting} onClick={handleExport}>
  ${label}
</Button>`

const busyExample = (
  label: string,
) => `<Button aria-busy={isExporting} onClick={openExportPanel}>
  ${label}
</Button>`

const disabledExample = (
  label: string,
  selectionLabel: string,
) => `const reasonId = useId()
const reason = '${label}'
const disabled = selectedCount === 0

return (
  <>
    <Button
      disabled={disabled}
      tooltipWhenDisabled
      tooltip={disabled ? reason : undefined}
      aria-describedby={disabled ? reasonId : undefined}
      onClick={exportSelected}
    >
      ${selectionLabel}
    </Button>
    {disabled && <span hidden id={reasonId}>{reason}</span>}
  </>
)`

export const states = {
  danger: guide.state({
    title: { ru: 'Опасные действия', en: 'Destructive actions' },
    description:
      'Set `tone="danger"` for actions that permanently discard data. Identify the row and ask for confirmation before deleting it. Show progress on the confirmation button. Ghost and Overlay use a red label. Outline also has a red border. All three variants get a red tint on hover. The Overlay shadow stays neutral. The loading indicator keeps its usual color.',
    example: dangerExample('Delete row'),
  }),
  disabled: guide.state({
    title: { ru: 'Недоступность', en: 'Disabled state' },
    description:
      'By default, `disabled` prevents activation and removes the button from the tab order. `focusableWhenDisabled` keeps it focusable. `tooltipWhenDisabled` also enables the tooltip. Associate the reason with the button using `aria-describedby`.',
    example: disabledExample('Select at least one row', 'Export selected rows'),
  }),
  pending: guide.state({
    title: {
      ru: 'Блокировка повторного запуска',
      en: 'Preventing duplicate actions',
    },
    description:
      'Set `pending` to replace the content with a spinner and prevent duplicate calls. The button keeps its width and focus. If it triggers a menu, `pending` blocks both pointer and keyboard activation. It exposes `aria-busy` while the action runs and `aria-disabled` to indicate that another press is blocked. Clear `pending` in `finally`. Report errors near the affected data or in a notification.',
    example: pendingExample('Export report'),
  }),
  busy: guide.state({
    title: { ru: 'Фоновая операция', en: 'Background work' },
    description:
      'With `aria-busy`, the button stays actionable. Hover or focus it with the keyboard to reveal its content in place of the spinner. You can open the export panel while the report is being prepared.',
    example: busyExample('Open export panel'),
  }),
} satisfies DocsStates

export const api = uiPages.Button
