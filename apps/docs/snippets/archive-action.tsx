import type { AppHistoryEntry } from '@quarelle/plugins'

interface ArchiveButtonProps {
  /** A table with the `editHistory` plugin. */
  table: { pushHistory: (entry: AppHistoryEntry) => string | undefined }
  orderId: string
  setArchived: (
    id: string,
    archived: boolean,
    signal?: AbortSignal,
  ) => Promise<void>
}

export function ArchiveButton({
  table,
  orderId,
  setArchived,
}: ArchiveButtonProps) {
  const archive = async () => {
    await setArchived(orderId, true)
    table.pushHistory({
      label: `Archive ${orderId}`,
      target: { row: orderId },
      undo: ({ signal }) => setArchived(orderId, false, signal),
      redo: ({ signal }) => setArchived(orderId, true, signal),
    })
  }

  return (
    <button type="button" onClick={() => void archive()}>
      Archive
    </button>
  )
}
