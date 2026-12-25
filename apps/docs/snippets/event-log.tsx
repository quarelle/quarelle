import { DataGrid, useCreateTable } from '@quarelle/core'
import {
  columnSorting,
  serverRowModel,
  type ServerRowsRequest,
  type ServerRowsResponse,
} from '@quarelle/plugins'

export interface LogEvent {
  id: string
  time: string
  message: string
}

const columns = [
  { accessorKey: 'time', header: 'Time', size: 200, enableSorting: true },
  { accessorKey: 'message', header: 'Event', size: 420 },
]

const noRows: LogEvent[] = []

interface EventLogProps {
  loadEvents: (
    request: ServerRowsRequest,
  ) => Promise<ServerRowsResponse<LogEvent>>
  /** The place of the event in the current order. */
  findEvent: (id: string) => Promise<number>
}

export function EventLog({ loadEvents, findEvent }: EventLogProps) {
  const table = useCreateTable({
    columns,
    data: noRows,
    getRowId: event => event.id,
    plugins: [columnSorting(), serverRowModel({ getRows: loadEvents })],
  })

  const showEvent = async (id: string) => {
    const index = await findEvent(id)
    const found = await table.scrollToRow(id, { index, align: 'center' })
    if (!found) window.alert('This event is no longer in the list.')
  }

  return (
    <>
      <button type="button" onClick={() => void showEvent('event-5000')}>
        Show event 5000
      </button>
      <DataGrid table={table} height={400} />
    </>
  )
}
