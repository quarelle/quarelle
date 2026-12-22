/** Язык форм слова, чисел и списков подписей по умолчанию (ADR 0132, LC5). */
export const DEFAULT_LOCALE = 'en-US'

/** Формы слова по числу (`Intl.PluralRules`) и `zero` для нуля в любом языке. */
export const PLURAL_FORMS = [
  'zero',
  'one',
  'two',
  'few',
  'many',
  'other',
] as const

export type PluralForm = (typeof PLURAL_FORMS)[number]

export const isFormOf = (
  key: string,
  params: Readonly<Record<string, readonly string[]>>,
) => {
  const cut = key.lastIndexOf('_')
  const names = params[key.slice(0, cut)]
  return (
    cut > 0 &&
    Array.isArray(names) &&
    names.includes('count') &&
    (PLURAL_FORMS as readonly string[]).includes(key.slice(cut + 1))
  )
}

const numberFormats = new Map<string, Intl.NumberFormat>()
const listFormats = new Map<string, Intl.ListFormat>()
const pluralRules = new Map<string, Intl.PluralRules>()

const cached = <T>(cache: Map<string, T>, locale: string, make: () => T) => {
  let value = cache.get(locale)
  if (!value) {
    value = make()
    cache.set(locale, value)
  }
  return value
}

const formatValue = (value: unknown, locale: string): string => {
  if (typeof value === 'number') {
    return cached(
      numberFormats,
      locale,
      () => new Intl.NumberFormat(locale),
    ).format(value)
  }
  if (Array.isArray(value)) {
    return cached(
      listFormats,
      locale,
      () => new Intl.ListFormat(locale),
    ).format(value.map(String))
  }
  return String(value)
}

/** `{имя}` → значение параметра; без такого параметра подстановка остаётся текстом. */
export const formatTemplate = (
  template: string,
  params: Record<string, unknown>,
  locale: string,
): string =>
  template.replace(/\{(\w+)\}/g, (match, name: string) =>
    params[name] === undefined ? match : formatValue(params[name], locale),
  )

/** Шаблон формы слова по `count`: `_zero` при нуле, форма языка, затем ключ без суффикса. */
const pickTemplate = (
  source: Record<string, unknown>,
  key: string,
  count: unknown,
  locale: string,
): string | undefined => {
  if (typeof count === 'number') {
    const form = cached(
      pluralRules,
      locale,
      () => new Intl.PluralRules(locale),
    ).select(count)
    const forms = count === 0 ? ['zero', form] : [form]
    for (const suffix of forms) {
      const value = source[`${key}_${suffix}`]
      if (typeof value === 'string') return value
    }
  }
  const value = source[key]
  return typeof value === 'string' ? value : undefined
}

/** Словарь приложения и язык, по которым разрешены подписи: наборы владельцев читают их же. */
export const LABEL_SOURCE = Symbol('labelSource')

export interface LabelSource {
  own: Record<string, unknown>
  locale: string
}

/** Источник подписей: у объекта без него — английский словарь. */
export const labelSourceOf = (labels: object): LabelSource =>
  (labels as { [LABEL_SOURCE]?: LabelSource })[LABEL_SOURCE] ?? {
    own: {},
    locale: DEFAULT_LOCALE,
  }

/**
 * Подписи одного владельца: ключ словаря — `<prefix><ключ>`, без значения в словаре —
 * английское значение владельца; подписи с параметрами — функции с позиционными параметрами.
 */
export const resolveOwnLabels = (
  source: LabelSource,
  prefix: string,
  keys: readonly string[],
  defaults: Record<string, unknown>,
  params: Record<string, readonly string[]>,
): Record<string, unknown> => {
  const { own, locale } = source
  const labels: Record<string, unknown> = {}
  for (const key of keys) {
    const value = own[prefix + key]
    if (typeof value === 'function') {
      labels[key] = value
    } else if (!(key in params)) {
      labels[key] = typeof value === 'string' ? value : defaults[key]
    } else {
      const names = params[key]!
      labels[key] = (...args: unknown[]) => {
        const values = Object.fromEntries(
          names.map((name, index) => [name, args[index]]),
        )
        const template =
          pickTemplate(own, prefix + key, values.count, locale) ??
          pickTemplate(defaults, key, values.count, locale) ??
          ''
        return formatTemplate(template, values, locale)
      }
    }
  }
  return labels
}
