import type { RowTransaction } from '@quarelle/core'
import type { LogEvent } from './event-log'

interface EventTable {
  applyRowTransaction: (transaction: RowTransaction<LogEvent>) => unknown
}

/** Call it when the server reports a change, for example over a WebSocket. */
export function showChange(
  table: EventTable,
  change: { changed: LogEvent[]; removedIds: string[] },
) {
  table.applyRowTransaction({
    update: change.changed,
    remove: change.removedIds,
  })
}
