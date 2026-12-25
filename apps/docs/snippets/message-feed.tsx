import { useState } from 'react'
import { DataGrid, useCreateTable } from '@quarelle/core'
import { infiniteScroll } from '@quarelle/plugins'

export interface Message {
  id: string
  author: string
  text: string
}

const columns = [
  { accessorKey: 'author', header: 'Author', size: 160 },
  { accessorKey: 'text', header: 'Message', size: 360 },
]

interface MessageFeedProps {
  firstMessages: Message[]
  loadMessages: (
    offset: number,
    signal: AbortSignal,
  ) => Promise<{ messages: Message[]; hasMore: boolean }>
}

export function MessageFeed({ firstMessages, loadMessages }: MessageFeedProps) {
  const [messages, setMessages] = useState(firstMessages)
  const [hasMore, setHasMore] = useState(true)

  const table = useCreateTable({
    columns,
    data: messages,
    getRowId: message => message.id,
    plugins: [
      infiniteScroll({
        hasMore,
        onLoadMore: async ({ loaded, signal }) => {
          const next = await loadMessages(loaded, signal)
          if (signal.aborted) return
          setMessages(current => [...current, ...next.messages])
          setHasMore(next.hasMore)
        },
      }),
    ],
  })

  return <DataGrid table={table} height={400} />
}
