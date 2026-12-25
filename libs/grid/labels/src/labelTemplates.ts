import {
  formatTemplate,
  pickTemplate,
} from '../../../runtime/messages/src/templates'
export {
  formatTemplate,
  isFormOf,
  PLURAL_FORMS,
  type PluralForm,
} from '../../../runtime/messages/src/templates'
/** Язык форм слова, чисел и списков подписей по умолчанию (ADR 0132, LC5). */
export const DEFAULT_LOCALE = 'en-US'

/** Словарь приложения и язык, по которым разрешены подписи: наборы владельцев читают их же. */
export const LABEL_SOURCE = Symbol('labelSource')

export interface LabelSource {
  lang: string
  own: Record<string, unknown>
  locale: string
}

/** Источник подписей: у объекта без него — английский словарь. */
export const labelSourceOf = (labels: object): LabelSource =>
  (labels as { [LABEL_SOURCE]?: LabelSource })[LABEL_SOURCE] ?? {
    lang: 'en',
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
  const { own, locale, lang } = source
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
        const translated = pickTemplate(own, prefix + key, values.count, lang)
        if (translated !== undefined)
          return formatTemplate(translated, values, locale, lang)
        const fallback = pickTemplate(defaults, key, values.count, 'en') ?? ''
        return formatTemplate(fallback, values, locale, 'en')
      }
    }
  }
  return labels
}
