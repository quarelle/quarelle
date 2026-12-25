import { type CellComponentProps, useCellPending } from '@quarelle/core'

interface PublishSwitchProps extends CellComponentProps {
  savePublished: (
    id: string,
    published: boolean,
    signal: AbortSignal,
  ) => Promise<void>
}

export function PublishSwitch({
  table,
  row,
  column,
  savePublished,
}: PublishSwitchProps) {
  const pending = useCellPending(table, row.id, column.id) !== undefined

  const change = (published: boolean) => {
    void table
      .runCellAction(
        { cell: [row.id, column.id] },
        ({ signal }) => savePublished(row.id, published, signal),
        { indicator: 'control', label: 'Publish', retry: true },
      )
      .catch(() => {})
  }

  return (
    <input
      type="checkbox"
      aria-label={`Publish ${row.id}`}
      checked={row.getValue<boolean>(column.id)}
      disabled={pending}
      onChange={event => change(event.target.checked)}
    />
  )
}
