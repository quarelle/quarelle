/**
 * Ожидание и итог действия на ячейке (ADR 0176): любой промис приложения ставит ожидание на
 * цель — волной на ячейках или только `aria-busy`, когда ожидание рисует контрол сам, — итог
 * снимает его, отказ — вспышкой отката и объявлением.
 */
import { registerPending, lateAnswer } from '../cancellation'
import { reportAction } from '../../diagnostics/debugActions'
import { announceLabel, announcerLabels } from '../../accessibility/announcer'
import {
  failureKeyOf,
  reportFailures,
  failureName,
} from '../failures/failuresFeature'
import { ENGLISH_LABELS } from '../../localization'
import { flashOutcome } from '../../flashes/flashFeature'
import type { FlashTarget } from '../../highlights/highlightFeature'
import { useSliceProjection } from '../../state/reactivity'
import {
  isThenable,
  rejectionText,
} from '../../../../../runtime/async/src/thenable'
import { cellPendingOf } from './actionStatus'
import { readActionStatus, writeActionStatus } from './actionStatusSlice'
import type { ActionRef } from '../actions'

export interface RunCellActionOptions {
  /** All active cell actions with this id match cancelPending({ kind: 'cellAction', id }). */
  id?: string
  /**
   * Who shows the pending state: `'cell'` (default) — a wave on the target cells, for an event
   * without a control; `'control'` — the control in the cell shows it, the cell only carries
   * `aria-busy`.
   */
  indicator?: 'cell' | 'control'
  /** Catalog action — the name of the failure entry and the outcome announcement (ADR 0182, §5). */
  action?: ActionRef
  /** Action name from the application — already translated; without `action` and `label` — "Saving". */
  label?: string
  /** An `accepted` flash on the target after success. */
  flashOnSuccess?: boolean
  /** True reruns the entire callback with a fresh signal. A custom handler owns its retry. */
  retry?: boolean | (() => unknown)
}

let lastAction = 0

// При повторном запуске передаём новому действию только совпадающие цели.
// Оставшиеся цели по-прежнему ждут ответа первого запроса.
const beginAction = (
  table: unknown,
  targets: readonly FlashTarget[],
  key: string | undefined,
  indicator: RunCellActionOptions['indicator'],
) => {
  const ids = new Set(targets.map(failureKeyOf))
  writeActionStatus(table, status => {
    let next: typeof status | undefined
    for (const [id, entry] of Object.entries(status)) {
      if (!id.startsWith('cellAction:') || !entry.target) continue
      const remaining = entry.target.filter(
        item => !ids.has(failureKeyOf(item)),
      )
      if (remaining.length === entry.target.length) continue
      next ??= { ...status }
      if (remaining.length) next[id] = { ...entry, target: remaining }
      else delete next[id]
    }
    if (key) {
      next ??= { ...status }
      next[key] = {
        pending: true,
        target: targets,
        ...(indicator === 'cell' ? { wave: true } : {}),
      }
    }
    return next ?? status
  })
}

const finishAction = (table: unknown, key: string) => {
  const targets = readActionStatus(table)[key]?.target
  if (targets)
    writeActionStatus(table, status => {
      const next = { ...status }
      delete next[key]
      return next
    })
  return targets
}

/** Поставить ожидание промиса на цель и показать его итог (AC1–AC3). */
export const runCellAction = <T>(
  table: unknown,
  target: FlashTarget | readonly FlashTarget[],
  run: (context: { signal: AbortSignal }) => Promise<T> | T,
  options: RunCellActionOptions = {},
): Promise<T> => {
  const {
    indicator = 'cell',
    action,
    label,
    flashOnSuccess,
    retry,
    id,
  } = options
  const named =
    action || label !== undefined
      ? { action, label }
      : { action: { plugin: 'core', action: 'save' } }
  const controller = new AbortController()
  const { signal } = controller
  const targets: readonly FlashTarget[] = Array.isArray(target)
    ? target
    : [target as FlashTarget]
  const success = (targets: readonly FlashTarget[]) => {
    reportFailures(table, [], targets.map(failureKeyOf))
    if (flashOnSuccess) flashOutcome(table, targets, 'accepted')
    if (action || label)
      announceLabel(table, labels =>
        labels.announceActionDone(
          failureName(table, { action, label }, labels),
        ),
      )
  }
  let promise: Promise<T> | T
  try {
    promise = run({ signal })
  } catch (error) {
    promise = Promise.reject(error)
  }
  if (!isThenable(promise)) {
    beginAction(table, targets, undefined, indicator)
    success(targets)
    return Promise.resolve(promise)
  }
  const key = 'cellAction:' + ++lastAction
  const result = new Promise<T>((resolve, reject) => {
    let dropped = false
    const cancel = () => {
      unregister()
      finishAction(table, key)
      controller.abort()
      reject(signal.reason ?? new DOMException('Aborted', 'AbortError'))
    }
    const unregister = registerPending(table, {
      kind: 'cellAction',
      id: id ?? key,
      cancel: source => {
        if (signal.aborted) return
        cancel()
        reportAction(table, {
          plugin: 'core',
          action: 'cancel',
          source,
          detail: { kind: 'cellAction', id: id ?? key },
        })
        announceLabel(table, labels =>
          labels.announceActionCancelled(failureName(table, named, labels)),
        )
      },
      drop: () => {
        dropped = true
        cancel()
      },
    })
    beginAction(table, targets, key, indicator)
    Promise.resolve(promise).then(
      value => {
        if (signal.aborted) return dropped ? undefined : lateAnswer(table)
        unregister()
        const active = finishAction(table, key)
        if (active?.length) success(active)
        resolve(value)
      },
      (error: unknown) => {
        if (signal.aborted)
          return dropped ? undefined : lateAnswer(table, error)
        unregister()
        const targets = finishAction(table, key)
        reject(error)
        if (!targets?.length) return
        flashOutcome(table, targets, 'reverted')
        const labels = announcerLabels(table) ?? ENGLISH_LABELS
        const repeat =
          retry === true
            ? () => runCellAction(table, target, run, options)
            : retry
        reportFailures(
          table,
          targets.map(item => ({
            ...named,
            target: item,
            reason: rejectionText(error) ?? labels.actionFailedFallback,
            ...(repeat ? { retry: repeat } : {}),
          })),
        )
        announceLabel(table, labels =>
          labels.announceActionFailed(
            failureName(table, named, labels),
            rejectionText(error) ?? labels.actionFailedFallback,
          ),
        )
      },
    )
  })
  // Контрол может читать ошибку из реестра без await. Для вызывающего кода сохраняем отказ.
  void result.catch(() => {})
  return result
}

/** Returns the owner of the pending indicator, or undefined when idle. */
export const useCellPending = (
  table: unknown,
  rowId: string,
  columnId: string,
): RunCellActionOptions['indicator'] =>
  useSliceProjection(table, 'actionStatus', status => {
    const pending = cellPendingOf(table, status, rowId, columnId)
    return pending === 'wave'
      ? 'cell'
      : pending === 'busy'
        ? 'control'
        : undefined
  })
