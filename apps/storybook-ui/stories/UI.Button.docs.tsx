import type { ApiSections } from './DocsApi'
import { apiFields as field } from './apiFields'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsStates, DocsTranslation } from './DocsText'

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
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Кнопка запускает действие, например отправку формы, сохранение изменений или открытие диалогового окна.',
    en: 'A button triggers an action, such as submitting a form, saving changes or opening a dialog.',
  },
  example: { ru: usage('Сохранить'), en: usage('Save') },
  variants: { ru: 'Варианты', en: 'Variants' },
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
    ru: variants('Сохранить'),
    en: variants('Save'),
  },
  hierarchy: { ru: 'Иерархия действий', en: 'Action hierarchy' },
  priority: {
    ru: 'В пределах одной задачи выделяйте рамкой не более одной команды. Если цель — опубликовать документ, сохранение черновика остаётся альтернативой. При просмотре страниц оба направления равнозначны, поэтому обе кнопки можно оставить без рамки.',
    en: 'Give at most one action per task an outline. When the goal is to publish a document, saving a draft is a secondary action. When browsing pages, both directions are equally important, so both buttons can use Ghost.',
  },
  hierarchyCode: {
    ru: hierarchy(
      'Опубликовать',
      'Сохранить черновик',
      'Предыдущая',
      'Следующая',
    ),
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
  compositionCode: { ru: composition('Повторить'), en: composition('Retry') },
  behavior: { ru: 'Поведение', en: 'Behavior' },
  longLabel: { ru: 'Длинная подпись', en: 'Long label' },
  wrapping: {
    ru: 'Ширину кнопки и кнопки-ссылки задаёт содержимое. Если кнопки не помещаются рядом, разрешите им перейти на отдельные строки. Подпись переносится, только когда ширина самой кнопки или её контейнера ограничена.',
    en: 'Buttons and links styled as buttons size to their content. Let whole buttons move to the next line when space is tight. The label wraps only when the button or its container limits the available width.',
  },
  wrappingCode: {
    ru: longLabel('Сохранить изменения для всех встреч'),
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
    ru: links('Открыть MDN', 'Открыть справочник HTML в новой вкладке'),
    en: links('Open MDN', 'Open HTML reference in a new tab'),
  },
  asyncActions: { ru: 'Асинхронные действия', en: 'Asynchronous actions' },
  asyncText: {
    ru: 'Приложение управляет индикацией загрузки. Выбор режима зависит от того, можно ли нажать кнопку повторно.',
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
    ru: code('<Button onClick={addRow}>Добавить строку</Button>'),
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
  danger: {
    title: { ru: 'Опасные действия', en: 'Destructive actions' },
    description: {
      ru: 'Для действий с необратимой потерей данных задайте `tone="danger"`. Перед удалением назовите строку и запросите подтверждение. Показывайте ожидание на кнопке подтверждения. У Ghost и Overlay красной становится подпись, у Outline ещё и рамка. При наведении у всех трёх вариантов появляется красная подсветка. Тень Overlay остаётся нейтральной. Во время загрузки индикатор сохраняет обычный цвет.',
      en: 'Set `tone="danger"` for actions that permanently discard data. Identify the row and ask for confirmation before deleting it. Show progress on the confirmation button. Ghost and Overlay use a red label. Outline also has a red border. All three variants get a red tint on hover. The Overlay shadow stays neutral. The loading indicator keeps its usual color.',
    },
    example: {
      ru: dangerExample('Удалить строку'),
      en: dangerExample('Delete row'),
    },
  },
  disabled: {
    title: { ru: 'Недоступность', en: 'Disabled state' },
    description: {
      ru: 'По умолчанию `disabled` блокирует действие и исключает кнопку из обхода по Tab. `focusableWhenDisabled` сохраняет возможность фокусировки. `tooltipWhenDisabled` также разрешает подсказку. Свяжите причину блокировки с кнопкой через `aria-describedby`.',
      en: 'By default, `disabled` prevents activation and removes the button from the tab order. `focusableWhenDisabled` keeps it focusable. `tooltipWhenDisabled` also enables the tooltip. Associate the reason with the button using `aria-describedby`.',
    },
    example: {
      ru: disabledExample(
        'Выберите хотя бы одну строку',
        'Выгрузить выбранные строки',
      ),
      en: disabledExample('Select at least one row', 'Export selected rows'),
    },
  },
  pending: {
    title: {
      ru: 'Блокировка повторного запуска',
      en: 'Preventing duplicate actions',
    },
    description: {
      ru: 'На время команды `pending` заменяет содержимое спиннером и блокирует повторный запуск. Кнопка сохраняет ширину и фокус. Если она открывает меню, `pending` блокирует открытие мышью и с клавиатуры. Она сообщает о занятости через `aria-busy` и о запрете повтора через `aria-disabled`. Снимите `pending` в `finally`. При ошибке сообщите причину рядом с данными или в уведомлении.',
      en: 'Set `pending` to replace the content with a spinner and prevent duplicate calls. The button keeps its width and focus. If it triggers a menu, `pending` blocks both pointer and keyboard activation. It exposes `aria-busy` while the action runs and `aria-disabled` to indicate that another press is blocked. Clear `pending` in `finally`. Report errors near the affected data or in a notification.',
    },
    example: {
      ru: pendingExample('Выгрузить отчёт'),
      en: pendingExample('Export report'),
    },
  },
  busy: {
    title: { ru: 'Фоновая операция', en: 'Background work' },
    description: {
      ru: 'При `aria-busy` кнопка остаётся доступной. В покое виден спиннер. При наведении или фокусе с клавиатуры возвращается содержимое кнопки. Пока готовится отчёт, можно открыть панель выгрузки.',
      en: 'With `aria-busy`, the button stays actionable. Hover or focus it with the keyboard to reveal its content in place of the spinner. You can open the export panel while the report is being prepared.',
    },
    example: {
      ru: busyExample('Открыть панель выгрузки'),
      en: busyExample('Open export panel'),
    },
  },
} satisfies DocsStates

const buttonContent = {
  children: ['Подпись действия.', 'Action label.'],
  variant: [
    'Кнопка или ссылка с рамкой, без рамки или поверх содержимого.',
    'Bordered, transparent or elevated appearance for actions and links.',
    "'outline'",
  ],
  start: ['Содержимое перед подписью.', 'Content before the label.'],
  end: ['Содержимое после подписи.', 'Content after the label.'],
  tooltip: [
    'Дополнительное пояснение при наведении и фокусе.',
    'Additional information on hover and focus.',
  ],
  tooltipSide: field.tooltipSide,
  tone: field.tone,
} as const

export const api = {
  Button: { ...field.action, ...buttonContent },
  ButtonLink: { ...field.link, ...buttonContent },
} satisfies ApiSections
