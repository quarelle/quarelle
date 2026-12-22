import type { ApiSections } from './DocsApi'
import { Source } from '@storybook/addon-docs/blocks'
import type { DocsStates, DocsTranslation } from './DocsText'

const example = (
  <Source
    language="tsx"
    code={`import { Bubble } from '@quarelle/ui'

export function RowCount({ count }: { count: number }) {
  return <Bubble>{count}</Bubble>
}`}
  />
)

const dot = (
  label: string,
  all: string,
) => `import { Funnel } from 'lucide-react'

<>
  <IconButton
    label="${label}"
    active={active}
    aria-pressed={active}
    onClick={() => setActive(!active)}
  >
    <Funnel />
  </IconButton>
  <span>{active ? '${label}' : '${all}'}</span>
</>`

const count = (prefix: string) => `import { Funnel } from 'lucide-react'

const label = '${prefix}' + count

return (
  <>
    <Bubble tone="active" max={Infinity}>{count}</Bubble>
    <IconButton
      active
      count={count}
      label={count > 99 ? label + ' · 99+' : label}
      tooltip={label}
      onClick={openFilters}
    >
      <Funnel />
    </IconButton>
  </>
)`

const limit = `import { Bubble } from '@quarelle/ui'

export function BalanceChange({ delta }: { delta: number }) {
  return <Bubble max={999}>{delta}</Bubble>
}`

const compact = `import { Bubble } from '@quarelle/ui'

export function BalanceChange({ delta }: { delta: number }) {
  return <Bubble compact lang="ru">{delta}</Bubble>
}`

const variantCode = () => (
  <Source
    language="tsx"
    code={`<>
  <Bubble size="dot" tone="active" />
  <Bubble tone="draft">3</Bubble>
  <Bubble tone="error" max={999}>128</Bubble>
</>`}
  />
)

export const bubbleDocs = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Индикатор показывает состояние или количество объектов рядом с элементом интерфейса.',
    en: 'A badge shows a status or count next to an interface element.',
  },
  example: { ru: example, en: example },
  variantCode: { ru: variantCode(), en: variantCode() },
  variants: { ru: 'Варианты', en: 'Variants' },
  accent: {
    ru: 'Основной тон для количества, например числа выбранных строк.',
    en: 'The default tone for a count, such as the number of selected rows.',
  },
  active: {
    ru: 'Настройка действует. Например, к списку применён фильтр.',
    en: 'A setting is in effect, such as a filter applied to a list.',
  },
  draft: {
    ru: 'Изменения ещё не применены.',
    en: 'Changes have yet to be applied.',
  },
  error: {
    ru: 'Есть ошибки. Счётчик может показывать их количество.',
    en: 'Errors are present. A count can show how many.',
  },
} satisfies Record<string, DocsTranslation>

export const states = {
  dot: {
    title: { ru: 'Точка', en: 'Dot' },
    description: {
      ru: 'Точка обозначает состояние. Используйте `size="dot"` без `children`. Например, на кнопке фильтра она показывает, что в списке видна только часть заказов.',
      en: 'Use `size="dot"` without `children` to indicate a state. For example, a dot on a filter button can indicate that only some orders are visible.',
    },
    example: {
      ru: dot('Только открытые заказы', 'Все заказы'),
      en: dot('Open orders only', 'All orders'),
    },
  },
  count: {
    title: { ru: 'Счётчик', en: 'Count' },
    description: {
      ru: 'Покажите число, если от количества зависит решение пользователя. Например, перед сбросом фильтров полезно знать, сколько условий будет снято. Для сокращённого значения на кнопке сохраните точное число в подсказке и доступном имени.',
      en: 'Show a count when the quantity matters to a decision. For example, users may want to know how many filters they will clear. If a button abbreviates the count, include the exact number in its tooltip and accessible name.',
    },
    example: {
      ru: count('Активные фильтры, всего '),
      en: count('Active filters, total '),
    },
  },
  limit: {
    title: { ru: 'Ограничение значения', en: 'Count limit' },
    description: {
      ru: 'Свойство `max` задаёт порог сокращения. По умолчанию значения выше 99 отображаются как «99+». Отрицательные числа сохраняются целиком. Для точного значения передайте `max={Infinity}`.',
      en: 'Use `max` to set the threshold. Values above 99 display as “99+” by default. Negative numbers remain intact. Set `max={Infinity}` to show the full value.',
    },
    example: { ru: limit, en: limit },
  },
  compact: {
    title: { ru: 'Компактная запись', en: 'Compact notation' },
    description: {
      ru: 'Используйте `compact`, если достаточно оценить порядок величины. Число округляется до одной цифры после запятой, а скринридер получает точное значение. Формат сокращений задаёт `lang`. Если его пропустить, применяется регион из `UiLocaleProvider` или унаследованный язык. В этом режиме `max` не действует.',
      en: 'Use `compact` when an approximate magnitude is enough. The displayed value rounds to at most one decimal place. Screen readers get the exact number. An explicit `lang` overrides the regional format from `UiLocaleProvider` and the inherited language. Compact formatting ignores `max`.',
    },
    example: { ru: compact, en: compact.replace('lang="ru"', 'lang="en"') },
  },
  overflow: {
    title: { ru: 'В узкой строке', en: 'Narrow rows' },
    description: {
      ru: 'Точка и счётчик сохраняют ширину, когда места мало. Разрешите соседней подписи переноситься. Если для самого числа не хватает места, выберите `max` или `compact` с учётом языка и знака числа.',
      en: 'The dot and count keep their width when space is tight. Let the adjacent label wrap. If the number itself is too wide, choose `max` or `compact` with the language and sign in mind.',
    },
    example: {
      ru: `<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
  <span>Сообщения за неделю</span>
  <Bubble compact lang="ru">{1250}</Bubble>
</div>`,
      en: `<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
  <span>Messages this week</span>
  <Bubble compact lang="en">{1250}</Bubble>
</div>`,
    },
  },
} satisfies DocsStates

export const api = {
  Bubble: {
    children: [
      'Содержимое счётчика. Для точки children недоступен. Лимит и сокращения работают с числами.',
      'Count content. Omit children for dots. Limits and compact notation apply to numbers.',
    ],
    size: [
      'Выберите dot для точки без значения.',
      'Choose dot for an indicator without a value.',
      "'sm'",
    ],
    tone: ['Цвет индикатора.', 'Indicator color.', "'accent'"],
    max: [
      'Заменяет числа выше порога записью с плюсом. Отрицательные числа сохраняются.',
      'Shows a plus sign above the limit. Negative values stay unchanged.',
      '99',
    ],
    compact: [
      'Сокращает числа по правилам языка. Имеет приоритет над max.',
      'Uses localized compact numbers and takes priority over max.',
      'false',
    ],
    lang: [
      'Язык компактной записи чисел.',
      'Language for compact number formatting.',
      "'en'",
    ],
  },
} satisfies ApiSections
