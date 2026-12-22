import {
  defineLabels,
  definePlugin,
  type LabelDictionary,
} from '@quarelle/core'

interface NotesLabels {
  title: string
  summary: (author: string, count: number) => string
}

export const notesLabels = defineLabels<NotesLabels>()(
  'notes',
  {
    title: 'Notes',
    summary: '{author}: {count} notes',
    summary_one: '{author}: one note',
  },
  { summary: ['author', 'count'] },
)

declare module '@quarelle/core' {
  interface PluginLabels {
    notes: typeof notesLabels
  }
}

export const notes = definePlugin()({ id: 'notes', labels: [notesLabels] })

export const translations = {
  'notes.title': 'Notizen',
  'notes.summary': '{author}: {count} Notizen',
  'notes.summary_one': '{author}: eine Notiz',
} satisfies LabelDictionary
