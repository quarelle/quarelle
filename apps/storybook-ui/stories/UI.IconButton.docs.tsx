import type { ApiSections } from './DocsApi'
import { apiFields as field } from './apiFields'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsStates, DocsTranslation } from './DocsText'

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
    ru: 'Если смысл значка трудно понять без пояснений, выберите `Button` с видимой подписью.',
    en: 'Choose a `Button` with a visible label if the icon is hard to recognize on its own.',
  },
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Кнопка со значком запускает действие без видимой подписи и показывает его название в подсказке.',
    en: 'An icon button triggers an action without a visible label and shows the action name in a tooltip.',
  },
  example: {
    ru: example('Добавить в избранное'),
    en: example('Add to favorites'),
  },
  variantCode: {
    ru: variantCode('Добавить в избранное'),
    en: variantCode('Add to favorites'),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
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
  longLabel: {
    title: { ru: 'Длинное имя и подсказка', en: 'Long names and tooltips' },
    description: {
      ru: 'Если рядом несколько одинаковых кнопок, уточните в имени, к какому отчёту относится действие. Длинное имя переносится в подсказке. Когда имя файла нужно только для уточнения, оставьте в `label` короткую команду, покажите имя файла в `tooltip` и свяжите его с кнопкой через `aria-describedby`.',
      en: 'When several buttons perform the same action, name the report each button affects. Long names wrap in the tooltip. If the file name is supplementary, keep the command in `label`, include the file name in `tooltip`, and associate it with the button using `aria-describedby`.',
    },
    example: {
      ru: longLabelExample('Добавить отчёт в избранное'),
      en: longLabelExample('Add report to favorites'),
    },
  },
  keyboard: {
    title: { ru: 'Доступное имя и фокус', en: 'Accessible name and focus' },
    description: {
      ru: 'Свойство `label` задаёт доступное имя и текст подсказки. Для дополнительного пояснения используйте `tooltip`. При фокусе с клавиатуры подсказка открывается автоматически. Enter и пробел запускают действие. Для переключателя обновляйте `aria-pressed`.',
      en: 'The `label` prop supplies the accessible name and default tooltip. Use `tooltip` for a longer explanation. Keyboard focus reveals the tooltip. Enter and Space activate the button. For a toggle, update `aria-pressed`.',
    },
    example: {
      ru: '<IconButton\n  label="Добавить в избранное"\n  tooltip="Сохранить в избранном для быстрого доступа"\n  active={active}\n  aria-pressed={active}\n  onClick={() => setActive(value => !value)}\n>\n  <Star size={16} />\n</IconButton>',
      en: '<IconButton\n  label="Add to favorites"\n  tooltip="Save to favorites for quick access"\n  active={active}\n  aria-pressed={active}\n  onClick={() => setActive(value => !value)}\n>\n  <Star size={16} />\n</IconButton>',
    },
  },
  active: {
    title: { ru: 'Активное состояние', en: 'Active state' },
    description: {
      ru: 'Точка рядом со звездой показывает, что объект уже в избранном. Свяжите `active` и `aria-pressed` с одним состоянием.',
      en: 'The dot beside the star shows that the item is in favorites. Use the same state for `active` and `aria-pressed`.',
    },
    example: {
      ru: favoriteExample('Добавить в избранное'),
      en: favoriteExample('Add to favorites'),
    },
  },
  activeIcon: {
    title: { ru: 'Смена значка при включении', en: 'Changing the active icon' },
    description: {
      ru: 'Когда состояние можно передать самим значком, задайте `activeIcon` и отключите точку через `indicator={false}`. При переключении доступное имя остаётся прежним.',
      en: 'When the icon itself conveys the state, set `activeIcon` and hide the dot with `indicator={false}`. Keep the accessible name stable as the state changes.',
    },
    example: {
      ru: activeIconExample('Добавить в избранное'),
      en: activeIconExample('Add to favorites'),
    },
  },
  count: {
    title: { ru: 'Счётчик', en: 'Count badge' },
    description: {
      ru: 'У активной кнопки положительное значение `count` заменяет точку числом. Если на кнопке видно «99+», укажите точное число в подсказке. В доступное имя включите оба значения.',
      en: 'A positive `count` replaces the dot on an active button. When the badge reads “99+”, show the exact count in the tooltip and include both values in the accessible name.',
    },
    example: {
      ru: countExample('Фильтры, активно: '),
      en: countExample('Active filters: '),
    },
  },
  draft: {
    title: { ru: 'Неприменённые изменения', en: 'Unapplied changes' },
    description: {
      ru: 'Метка черновика показывает, что изменения ещё не применены. Если одновременно заданы `active` и `draft`, виден индикатор активного состояния.',
      en: 'A draft dot marks unapplied changes. When both `active` and `draft` are set, the active indicator takes precedence.',
    },
    example: {
      ru: draftExample('Настройки с неприменёнными изменениями', 'Настройки'),
      en: draftExample('Settings with unapplied changes', 'Settings'),
    },
  },
  errorCount: {
    title: { ru: 'Счётчик ошибок', en: 'Error count' },
    description: {
      ru: 'Для количества ошибок используйте `indicatorTone="error"`. Счётчик помогает заметить ошибки, а их причины стоит объяснить рядом с данными или в журнале.',
      en: 'Use `indicatorTone="error"` for an error count. The badge draws attention to errors. Explain what went wrong next to the affected data or in the error log.',
    },
    example: {
      ru: errorCountExample('Ошибок в журнале: '),
      en: errorCountExample('Errors in log: '),
    },
  },
  danger: {
    title: { ru: 'Опасные действия', en: 'Destructive actions' },
    description: {
      ru: 'Для необратимых действий задайте `tone="danger"` и назовите последствие в `label`. Для подтверждения используйте текстовую кнопку с названием действия. Показывайте ожидание на кнопке подтверждения. У Ghost и Overlay красным становится значок, у Outline ещё и рамка. При наведении у всех трёх вариантов появляется красная подсветка. Тень Overlay остаётся нейтральной. Спиннер сохраняет обычный цвет.',
      en: 'For destructive actions, set `tone="danger"` and describe the consequence in `label`. Use a text button that names the action for confirmation. Show progress on the confirmation button. Ghost and Overlay use a red icon. Outline also has a red border. All three variants get a red tint on hover. The Overlay shadow stays neutral. The spinner keeps its usual color.',
    },
    example: {
      ru: dangerExample('Сбросить правки'),
      en: dangerExample('Discard changes'),
    },
  },
  pending: {
    title: {
      ru: 'Блокировка повторного запуска',
      en: 'Preventing duplicate actions',
    },
    description: {
      ru: 'На время запроса `pending` блокирует повторный запуск и сохраняет фокус. Кнопка сообщает о занятости через `aria-busy` и о запрете повтора через `aria-disabled`. Спиннер заменяет иконку и индикатор активности. При завершении снимите `pending`. Если запрос не удался, объясните причину и дайте повторить действие.',
      en: 'During a request, `pending` prevents duplicate actions and keeps focus on the button. The button exposes `aria-busy` while the action runs and `aria-disabled` to indicate that another press is blocked. A spinner replaces the icon and the active indicator. Clear `pending` when the request settles. If it fails, explain why and allow a retry.',
    },
    example: {
      ru: pendingExample('Выгрузить отчёт'),
      en: pendingExample('Export report'),
    },
  },
  busy: {
    title: {
      ru: 'Фоновая операция',
      en: 'Background work',
    },
    description: {
      ru: 'При `aria-busy` кнопка остаётся доступной. В покое виден спиннер. При наведении или фокусе с клавиатуры возвращается иконка. Пока готовится отчёт, можно открыть панель выгрузки.',
      en: 'With `aria-busy`, the button stays actionable. Hover or focus it with the keyboard to reveal the icon in place of the spinner. You can open the export panel while the report is being prepared.',
    },
    example: {
      ru: busyExample('Открыть панель выгрузки'),
      en: busyExample('Open export panel'),
    },
  },
  disabled: {
    title: { ru: 'Недоступное действие', en: 'Disabled action' },
    description: {
      ru: 'Обычно клавиша Tab пропускает недоступную кнопку. `tooltipWhenDisabled` позволяет сфокусировать кнопку и прочитать подсказку. Действие остаётся недоступным, в том числе открытие меню. Свяжите объяснение с кнопкой через `aria-describedby`.',
      en: 'Tab normally skips a disabled button. `tooltipWhenDisabled` allows focus and displays the tooltip. The action stays disabled, including when the button opens a menu. Connect the explanation using `aria-describedby`.',
    },
    example: {
      ru: disabledExample(
        'Выберите хотя бы одну строку',
        'Выгрузить выбранные строки',
      ),
      en: disabledExample('Select at least one row', 'Export selected rows'),
    },
  },
} satisfies DocsStates

export const api = {
  IconButton: {
    children: ['Значок команды.', 'Action icon.'],
    label: [
      'Доступное имя и исходный текст подсказки.',
      'Accessible name and fallback tooltip.',
    ],
    'aria-label': [
      'Переопределяет доступное имя из label.',
      'Overrides the accessible name from label.',
    ],
    tooltip: [
      'Текст подсказки. Сам по себе не задаёт доступное имя.',
      'Tooltip text. Supply the accessible name separately.',
      'label',
    ],
    tooltipSide: field.tooltipSide,
    variant: [
      'Кнопка без рамки, с рамкой или поверх содержимого.',
      'Transparent, bordered or elevated appearance.',
      "'ghost'",
    ],
    size: ['Размер кнопки и значка.', 'Button and icon size.', "'default'"],
    shape: ['Форма кнопки.', 'Button shape.', "'circle'"],
    tone: field.tone,
    ...field.action,
    active: ['Отмечает включённый режим.', 'Marks an active mode.', 'false'],
    activeIcon: [
      'Заменяет значок при активном режиме.',
      'Replaces the icon while active.',
    ],
    indicator: [
      'Показывает индикатор активного режима.',
      'Shows the active indicator.',
      'true',
    ],
    indicatorTone: [
      'Цвет индикатора активного режима.',
      'Tone of the active indicator.',
      "'active'",
    ],
    count: [
      'Положительное число вместо точки при активном режиме.',
      'Positive count in place of the active dot.',
    ],
    draft: [
      'Отмечает неприменённые изменения. У active приоритет.',
      'Marks unapplied changes. Active takes priority.',
      'false',
    ],
    render: field.render,
    disabledClassName: [
      'Дополнительный класс отключённой кнопки.',
      'Additional class when disabled.',
    ],
  },
} satisfies ApiSections
