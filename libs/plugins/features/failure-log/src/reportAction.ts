import type { Failure } from '../../../../grid/engine/src/actions/failures/failuresFeature'
import {
  reportAction,
  userSourceOf,
} from '../../../../grid/engine/src/diagnostics/debugActions'
type LogAction =
  | 'show'
  | 'retry'
  | 'close'
  | 'discard'
  | 'clearAll'
  | 'discardAll'
  | 'retryGroup'
  | 'discardGroup'

/** Действие журнала — в канал действий (ADR 0125). */
export const reportFailureLogAction = (
  table: unknown,
  action: LogAction,
  failures: readonly Failure[] | undefined,
  event: unknown,
) =>
  reportAction(table, {
    plugin: 'failureLog',
    action,
    ...(failures?.length === 1
      ? { detail: { key: failures[0]!.key } }
      : failures
        ? { detail: { keys: failures.map(failure => failure.key) } }
        : {}),
    source: userSourceOf(event),
  })
