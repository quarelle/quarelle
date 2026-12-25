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

// Private-use subtags can create arbitrarily many distinct locale keys.
const maxLocales = 64
const numberFormats = new Map<string, Intl.NumberFormat>()
const listFormats = new Map<string, Intl.ListFormat>()
const pluralRules = new Map<string, Intl.PluralRules>()

const cached = <T>(cache: Map<string, T>, locale: string, make: () => T) => {
  let value = cache.get(locale)
  if (!value) {
    value = make()
    if (cache.size >= maxLocales) cache.delete(cache.keys().next().value!)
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
  lang = locale,
): string =>
  template.replace(/\{(\w+)\}/g, (match, name: string) =>
    !Object.hasOwn(params, name) || params[name] === undefined
      ? match
      : formatValue(params[name], Array.isArray(params[name]) ? lang : locale),
  )

/** Шаблон формы слова по `count`: `_zero` при нуле, форма языка, затем ключ без суффикса. */
export const pickTemplate = (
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
      if (
        Object.hasOwn(source, key + '_' + suffix) &&
        typeof value === 'string'
      )
        return value
    }
  }
  const value = source[key]
  return Object.hasOwn(source, key) && typeof value === 'string'
    ? value
    : undefined
}
