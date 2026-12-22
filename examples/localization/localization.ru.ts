// Русский словарь подписей таблицы для историй — JSON из строк-шаблонов (ADR 0132, LC9):
// перевод каждой подписи, новая подпись библиотеки без перевода роняет typecheck.
import type { LabelDictionary, GridLabels, LabelSet } from '@quarelle/core'
import type { allLabelSets } from '@quarelle/plugins'
import ru from './localization.ru.json'

// Расширения PluginLabels из примеров сторонних плагинов не входят в поставку.
type LabelKey<S> =
  S extends LabelSet<infer Owner, infer Labels>
    ? `${Owner}.${keyof Labels & string}`
    : never
type BuiltinKey = LabelKey<(typeof allLabelSets)[number]>

/** Перевод каждой подписи таблицы и встроенных владельцев (ADR 0182, §8). */
type FullTemplates = Record<keyof GridLabels | BuiltinKey, string> &
  LabelDictionary

export const RU_LABELS: FullTemplates = ru
