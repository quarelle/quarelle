import { Maximize2 } from 'lucide-react'
import { createPortal } from 'react-dom'
import { useEffect, useRef, useLayoutEffect } from 'react'
import { Popover } from '../../../ui/popup/src/popover/Popover'
import { IconButton as BuiltinIconButton } from '../../../ui/icon-button/src'
import { useUiComponent } from './controls/components'
import { useUiLocale } from '../../../ui/locale/src/UiLocaleProvider'
import { useLocalization } from '../../engine/src/localization'
import { labelSourceOf } from '../../labels/src'

interface Props {
  anchor: HTMLElement
  text: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onRemove: () => void
}

export default function FullTextPopover({
  anchor,
  text,
  open,
  onOpenChange,
  onRemove,
}: Props) {
  const IconButton = useUiComponent('IconButton', BuiltinIconButton)
  const { ru } = useUiLocale()
  const custom =
    labelSourceOf(useLocalization()).own['contextMenu.showFullText']
  const label =
    typeof custom === 'string'
      ? custom
      : ru
        ? 'Показать полностью'
        : 'Show full text'
  const host =
    anchor.closest('.data-grid__cell-wrapper-content') ?? anchor.parentElement
  const trigger = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    const button = trigger.current
    const grid = anchor.closest('.data-grid__container')
    if (!button || !grid || !host) return
    // Keep the action on the visible end of the value, even in a partially scrolled column.
    const place = () => {
      const title = anchor.getBoundingClientRect()
      const bounds = grid.getBoundingClientRect()
      const end = Math.min(
        title.right,
        bounds.left + grid.clientWidth,
        anchor.ownerDocument.documentElement.clientWidth,
      )
      const frame = host.getBoundingClientRect()
      button.style.left =
        Math.max(0, end - frame.left - button.offsetWidth - 2) + 'px'
    }
    place()
    const observer = new ResizeObserver(place)
    for (const node of [grid, host, anchor, button]) observer.observe(node)
    return () => observer.disconnect()
  }, [host, anchor])
  useEffect(() => {
    if (!host) return
    const observer = new MutationObserver(() => {
      if (!anchor.isConnected || anchor.textContent?.trim() !== text) onRemove()
    })
    observer.observe(host, {
      childList: true,
      subtree: true,
      characterData: true,
    })
    return () => observer.disconnect()
  }, [host, anchor, text, onRemove])
  if (!host || !anchor.isConnected) return null
  return createPortal(
    <Popover open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger>
        {/* eslint-disable-next-line react-hooks/static-components -- ADR 0243: the grid supplies this role. */}
        <IconButton
          ref={trigger}
          variant="overlay"
          style={{ position: 'absolute' }}
          aria-label={label}
          size="compact"
          data-full-text-trigger=""
          onClick={event => event.stopPropagation()}
        >
          <Maximize2 size={14} aria-hidden />
        </IconButton>
      </Popover.Trigger>
      <Popover.Content label={label} width={420} align="center">
        <div
          data-full-text=""
          tabIndex={0}
          style={{
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
            userSelect: 'text',
            cursor: 'text',
            paddingBlock: 'var(--qrl-comp-popup-padding)',
          }}
        >
          {text}
        </div>
      </Popover.Content>
    </Popover>,
    host,
  )
}
