import { useState } from 'react'
import { DataGrid, useCreateTable } from '@quarelle/core'

export interface Message {
  id: string
  from: string
  subject: string
  text: string
}

const columns = [
  { accessorKey: 'from', header: 'From' },
  { accessorKey: 'subject', header: 'Subject' },
]

export function MessageList({ messages }: { messages: Message[] }) {
  const [openId, setOpenId] = useState<string>()
  const table = useCreateTable({
    columns,
    data: messages,
    getRowId: message => message.id,
    enableKeyboardNavigation: true,
    onActiveCellChange: ({ rowIndex }) => {
      const row = table.getRowModel().rows[rowIndex]
      if (row) setOpenId(row.id)
    },
  })
  const open = messages.find(message => message.id === openId)

  return (
    <>
      <DataGrid table={table} height={240} />
      <article aria-label="Message">{open?.text ?? 'Choose a message'}</article>
    </>
  )
}
