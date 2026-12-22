/**
 * Подписи владельцев (ADR 0182, §8): плагин или общий модуль объявляет свои ключи с
 * английскими значениями, в словаре таблицы ключ — `<владелец>.<ключ>`. Ядро знает только
 * механизм: набор разрешает свои подписи из того же словаря и языка, что и подписи ядра.
 */
import {
  PLURAL_FORMS,
  isFormOf,
  type PluralForm,
  labelSourceOf,
  resolveOwnLabels,
} from './labelTemplates'
import { isCoreLabelKey } from './labels'

/**
 * Owners' label sets by their id — for the type of the application's dictionary. An owner
 * augments the interface (`declare module`): `interface PluginLabels { archiveRows: typeof archiveRowsLabels }`.
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface PluginLabels {}

type Owner = keyof PluginLabels & string

/** Labels of a set. */
type LabelsOf<S> = S extends LabelSet<string, infer T> ? T : never

/** Подписи набора с параметром `count`: только у них бывают ключи форм слова. */
type CountKeys<P> = {
  [K in keyof P]: P[K] extends readonly string[]
    ? 'count' extends P[K][number]
      ? K
      : never
    : never
}[keyof P] &
  string

type UnionToIntersection<U> = (
  U extends unknown ? (value: U) => void : never
) extends (value: infer I) => void
  ? I
  : never

/** Owner keys in the application's dictionary: a template string or a function, word forms `_<form>`. */
export type PluginDictionary = UnionToIntersection<
  {
    [P in Owner]: {
      [K in keyof LabelsOf<PluginLabels[P]> & string as `${P}.${K}`]?:
        LabelsOf<PluginLabels[P]>[K] | string
    } & {
      [
        K in `${P}.${CountKeys<PluginLabels[P]['params']>}_${PluralForm}`
      ]?: string
    }
  }[Owner]
>

type FunctionKeys<T> = {
  [K in keyof T]: T[K] extends (...args: never[]) => string ? K : never
}[keyof T] &
  string

// Map the argument tuple, retaining arity and accepting readonly names.
type ParameterNames<Args extends readonly unknown[]> = {
  readonly [I in keyof Args]: string
}

type LabelParams<T> = {
  [K in FunctionKeys<T>]: T[K] extends (...args: infer Args) => string
    ? ParameterNames<Args>
    : never
}

type NoExtraKeys<Input, Keys extends PropertyKey> = Input &
  Record<Exclude<keyof Input, Keys>, never>

/** An owner's label set: calling it with the table's labels gives the owner's labels in its language. */
export interface LabelSet<
  TId extends string = string,
  T = unknown,
  TParams = Readonly<Record<string, readonly string[]>>,
> {
  (labels: object): T
  readonly id: TId
  /** Keys without word forms. */
  readonly keys: readonly string[]
  readonly defaults: Readonly<Record<string, string>>
  readonly params: TParams
}

/**
 * Declares an owner's labels: `T` is the labels type, `defaults` are English template strings
 * with `{name}` and `_<form>` word forms, `params` are the parameter names of function labels
 * in order. Only labels with a `count` parameter accept plural defaults such as `items_one`.
 * Use `as const` when declaring the names separately.
 */
export const defineLabels =
  <T>() =>
  <
    TId extends string,
    const TParams extends LabelParams<T>,
    TDefaults extends Record<keyof T & string, string> & Record<string, string>,
  >(
    id: TId,
    defaults: NoExtraKeys<
      TDefaults,
      keyof T | `${CountKeys<NoInfer<TParams>>}_${PluralForm}`
    >,
    params: NoExtraKeys<TParams, FunctionKeys<T>>,
  ): LabelSet<TId, T, TParams> => {
    const own = params as Readonly<Record<string, readonly string[]>>
    const keys = Object.keys(defaults).filter(key => !isFormOf(key, own))
    const resolved = new WeakMap<object, T>()
    const set = (labels: object): T => {
      let value = resolved.get(labels)
      if (!value) {
        value = resolveOwnLabels(
          labelSourceOf(labels),
          `${id}.`,
          keys,
          defaults,
          own,
        ) as T
        resolved.set(labels, value)
      }
      return value
    }
    return Object.assign(set, { id, keys, defaults, params })
  }

/** Ключи словаря таблицы, которые объявляет набор: подписи и их формы слова. */
export const labelSetKeys = (set: LabelSet): string[] => {
  const params = set.params as Readonly<Record<string, readonly string[]>>
  const forms = Object.keys(set.defaults).filter(key => isFormOf(key, params))
  const counted = Object.entries(params)
    .filter(([, names]) => names.includes('count'))
    .flatMap(([key]) => PLURAL_FORMS.map(form => `${key}_${form}`))
  return [...new Set([...set.keys, ...forms, ...counted])].map(
    key => `${set.id}.${key}`,
  )
}

/**
 * Dictionary keys that neither the core nor the `sets` have. With `allLabelSets` it checks the
 * application's whole dictionary (ADR 0182, §9).
 */
export const unknownLabelKeys = (
  dictionary: object,
  sets: readonly LabelSet[] = [],
): string[] => {
  const owned = new Set(sets.flatMap(labelSetKeys))
  return Object.keys(dictionary).filter(
    key => !isCoreLabelKey(key) && !owned.has(key),
  )
}

/**
 * Неизвестные ключи, о которых таблица может судить (AN14): словарь общий на все таблицы,
 * поэтому ключ владельца не из её наборов — не опечатка.
 */
export const unknownTableLabelKeys = (
  dictionary: object,
  sets: readonly LabelSet[] = [],
): string[] =>
  unknownLabelKeys(dictionary, sets).filter(
    key => !key.includes('.') || sets.some(set => key.startsWith(`${set.id}.`)),
  )
