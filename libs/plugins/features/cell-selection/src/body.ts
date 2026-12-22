/**
 * Вклад интерфейса выделения ячеек в тело (ADR 0170, §5): мышь и копирование над телом,
 * автопрокрутка у края, клавиши выделения.
 */
import { useEffect } from 'react'
import { useLatest } from '../../../../runtime/react/src/useLatest'
import { keyboardShortcutsEnabled } from '../../../../grid/engine/src/input/keyboardPlatform'
import type {
  BodyContributions,
  PluginBodyEventTarget,
  PluginRootHookProps,
} from '../../../../grid/engine/src/extensions/bodyContributions'
import { useCellSelectionAutoScroll } from './autoScroll'
import { copyOnEvent, isInteractive, useCopyAbort } from './copyEvent'
import { cutOnEvent } from './clear'
import { isTextField, pasteOnEvent } from './paste'
import { cellSelectionKeys } from './keys'
import { extendSelection, startSelection } from './pointer'
import { useRangeHandle } from './rangeHandle'

const clipboardEvents = {
  copy: copyOnEvent,
  cut: cutOnEvent,
  paste: (event: ClipboardEvent, { table }: PluginBodyEventTarget) => {
    if (keyboardShortcutsEnabled(table) && isInteractive(table))
      pasteOnEvent(event, table)
  },
}

// Firefox can deliver native clipboard events to body instead of the focused
// non-editable cell. Keep DOM selection intact and never replay a bubbling event.
function useBodyClipboardFallback(props: PluginRootHookProps) {
  const latest = useLatest(props)
  useEffect(() => {
    const doc = latest.current.getScrollElement()?.ownerDocument
    if (!doc) return
    const handle = (event: ClipboardEvent) => {
      if (
        event.target !== doc.body ||
        event.defaultPrevented ||
        !event.isTrusted
      )
        return
      const cell = doc.activeElement
      if (
        !cell?.matches('.data-grid__body-cell[data-column-id]') ||
        isTextField(cell)
      )
        return
      const { table, getScrollElement } = latest.current
      const container = getScrollElement()
      if (!container || cell.closest('.data-grid__container') !== container)
        return
      if (doc.getSelection()?.toString()) return
      clipboardEvents[event.type as keyof typeof clipboardEvents](event, {
        table,
      })
    }
    const types = ['copy', 'cut', 'paste'] as const
    for (const type of types) doc.addEventListener(type, handle)
    return () => {
      for (const type of types) doc.removeEventListener(type, handle)
    }
  }, [latest])
}

const useCellSelectionRoot = (props: PluginRootHookProps) => {
  // Автопрокрутка при протяжке выделения у края и за пределами таблицы.
  useCellSelectionAutoScroll(props.table, props.getScrollElement)
  useCopyAbort(props)
  useBodyClipboardFallback(props)
  // Маркер угла активного диапазона (ADR 0198).
  return useRangeHandle(props)
}

export const cellSelectionBody: BodyContributions = {
  root: {
    id: 'cellSelection',
    useRoot: useCellSelectionRoot,
    events: {
      mousedown: startSelection,
      hover: extendSelection,
      ...clipboardEvents,
    },
  },
  keys: cellSelectionKeys,
}
