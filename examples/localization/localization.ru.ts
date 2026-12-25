// Русский словарь подписей таблицы для историй — JSON из строк-шаблонов (ADR 0132, LC9):
// перевод каждой подписи, новая подпись библиотеки без перевода роняет typecheck.
import type { LabelDictionary } from '@quarelle/core'
import type { GridMessageKey } from './messages.generated'
import ru from './localization.ru.json'

type FullTemplates = Record<GridMessageKey, string> & LabelDictionary

export const RU_LABELS: FullTemplates = ru
