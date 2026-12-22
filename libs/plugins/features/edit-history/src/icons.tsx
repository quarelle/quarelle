/** Иконки истории из переопределяемого набора `icons` (ADR 0222). */
import { History, Redo2, Undo2 } from 'lucide-react'
import { useIconOverrides } from '../../../../grid/rendering/src/icons'

export const UndoIcon = () => {
  const { undo: Icon = Undo2 } = useIconOverrides()
  return <Icon width={16} height={16} />
}

export const RedoIcon = () => {
  const { redo: Icon = Redo2 } = useIconOverrides()
  return <Icon width={16} height={16} />
}

export const HistoryIcon = () => {
  const { editHistory: Icon = History } = useIconOverrides()
  return <Icon width={16} height={16} />
}
