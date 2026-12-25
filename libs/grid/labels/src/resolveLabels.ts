/**
 * Разрешитель подписей (ADR 0132): словарь «ключ → строка-шаблон или функция» поверх
 * английского словаря-шаблона становится подписями `GridLabels`, которые потребители
 * вызывают как функции.
 */
import {
  DEFAULT_LABELS,
  LABEL_PARAMS,
  LABEL_KEYS,
  type CoreLabelDictionary,
  type GridLabels,
} from './labels'
import {
  DEFAULT_LOCALE,
  LABEL_SOURCE,
  type LabelSource,
  resolveOwnLabels,
} from './labelTemplates'
import type { PluginDictionary } from './pluginLabels'

export { LABEL_PARAMS } from './labels'
export {
  DEFAULT_LOCALE,
  PLURAL_FORMS,
  formatTemplate,
  labelSourceOf,
} from './labelTemplates'

/**
 * The application's label dictionary: a value is a template string with `{name}` or a function,
 * as in `GridLabels`; labels with `count` also have word-form keys `<key>_<form>`; owner labels
 * use `<owner>.<key>` keys (ADR 0182, §8).
 */
export type LabelDictionary = CoreLabelDictionary & PluginDictionary

/**
 * A dictionary without keys missing from `LabelDictionary`: TypeScript flags an excess property
 * only on a literal; this flags it on a JSON module too (ADR 0182, AN21). A type with arbitrary
 * keys (`Record<string, string>`) passes: the table checks it in development.
 */
export type ExactLabelDictionary<D> = D & {
  [K in Exclude<keyof D, keyof LabelDictionary>]: string extends K
    ? unknown
    : never
}

/**
 * Подписи таблицы: словарь приложения поверх английского словаря-шаблона. Подписи с
 * параметрами — функции с позиционными параметрами, как в `GridLabels`. Подписи плагинов
 * разрешает их набор (`defineLabels`) из того же словаря.
 */
export const resolveLabels = (
  dictionary: LabelDictionary | undefined,
  locale: string,
  lang = locale,
): GridLabels => {
  const source: LabelSource = {
    lang,
    own: (dictionary ?? {}) as Record<string, unknown>,
    locale,
  }
  const labels = resolveOwnLabels(
    source,
    '',
    LABEL_KEYS,
    DEFAULT_LABELS as Record<string, unknown>,
    LABEL_PARAMS,
  )
  return Object.assign(labels, {
    [LABEL_SOURCE]: source,
  }) as unknown as GridLabels
}

/** Английские подписи таблицы без словаря приложения. */
export const ENGLISH_LABELS = resolveLabels(undefined, DEFAULT_LOCALE)
