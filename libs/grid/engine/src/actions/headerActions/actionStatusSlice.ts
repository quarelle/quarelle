import type { Updater } from '../../../../types/src'
import type { FlashTarget } from '../../highlights/highlightFeature'
import type { GridLabels } from '../../localization'
import type { MenuAction } from './types'

/**
 * Итог действия всей таблицы, не отказ (ADR 0227, §1): плашка на месте плашки отказа — свой
 * тон, действие и самостоятельный уход. Общий канал: пишет любой плагин.
 */
export interface TableNotice {
  /** Тон успеха или нейтральный (ADR 0227, §8); без него — вид плашки отказа. */
  tone?: 'success' | 'neutral'
  title: (labels: GridLabels) => string
  description?: (labels: GridLabels) => string
  action?: { label: (labels: GridLabels) => string; run: () => void }
  /** Через столько мс видимая плашка уходит сама (под указателем и с фокусом — нет). */
  hideAfter?: number
  /** Плашку закрыли крестиком или она ушла сама; без него запись снимает грид. */
  onClose?: () => void
}

export interface ActionStatusEntry {
  /** Итог действия всей таблицы для плашки (ADR 0227, §1); у записи — только он и `table`. */
  notice?: TableNotice
  /** Действие записи — для имени на кебабе (пункт раздела в корне меню не виден). */
  action?: MenuAction
  /** Запущено из меню: состояние видно на кебабе. */
  menu?: boolean
  /** Действие ждёт своего промиса. */
  pending?: boolean
  /** Цель действия: пока оно ждёт, её ячейки несут `aria-busy` (ADR 0152, §3). */
  target?: readonly FlashTarget[]
  /**
   * Ждущие ячейки большой цели словарём (ADR 0219, §10): ключ `строка\0колонка`, значение —
   * волна (`false` — ожидание без волны, у булева флажка). Пакет записи — одна запись.
   */
  cells?: ReadonlyMap<string, boolean>
  /** Инициатора не видно (контекстное меню): ожидание — волной на цели (ADR 0155, §1). */
  wave?: boolean
  /** Действие меняет всю таблицу: свечение под шапкой, отказ — плашкой (ADR 0155, §2). */
  table?: boolean
  /** Имя, причина отказа для плашки и повтор действия — у действия всей таблицы. */
  name?: (labels: GridLabels) => string
  /** Начало ожидания действия всей таблицы: от него — задержка плашки (ADR 0153, §5). */
  since?: number
  reason?: (labels: GridLabels) => string
  retry?: () => void
  /** Плашку отказа закрыли; отметка на кебабе остаётся. */
  dismissed?: boolean
  /** Отказ: отметка на кнопке, кебабе и иконка в пункте — до повтора или успеха. */
  failed?: boolean
  error?: unknown
  /** Отказ уже показан в открытом меню. */
  seen?: boolean
}

export type ActionStatus = Record<string, ActionStatusEntry>

type StatusAtom = {
  get: () => ActionStatus
  set: (value: ActionStatus) => void
}

export type StatusTable = { atoms: { actionStatus?: StatusAtom } }

export const EMPTY_ACTION_STATUS: ActionStatus = {}

/** Текущий срез; без фичи — пустой. */
export const readActionStatus = (table: unknown): ActionStatus =>
  (table as StatusTable | undefined)?.atoms?.actionStatus?.get() ??
  EMPTY_ACTION_STATUS

/** Обновить срез; без фичи — ничего. */
export const writeActionStatus = (
  table: unknown,
  updater: (prev: ActionStatus) => ActionStatus,
) =>
  (
    table as
      { setActionStatus?: (updater: Updater<ActionStatus>) => void } | undefined
  )?.setActionStatus?.(updater)

const withoutKey = (status: ActionStatus, key: string): ActionStatus => {
  if (!(key in status)) return status
  const next = { ...status }
  delete next[key]
  return next
}

/**
 * Показать итог действия всей таблицы (ADR 0227, §1): запись по ключу владельца заменяет его
 * прежний итог и встаёт последней — плашка показывает её.
 */
export const showTableNotice = (
  table: unknown,
  key: string,
  notice: TableNotice,
) =>
  writeActionStatus(table, status => ({
    ...withoutKey(status, key),
    [key]: { table: true, notice },
  }))

/** Снять итог по ключу; с `notice` — только если показан он, а не новый. */
export const closeTableNotice = (
  table: unknown,
  key: string,
  notice?: TableNotice,
) =>
  writeActionStatus(table, status => {
    const shown = status[key]?.notice
    return shown && (!notice || shown === notice)
      ? withoutKey(status, key)
      : status
  })
