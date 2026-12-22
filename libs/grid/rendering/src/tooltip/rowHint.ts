import { createContext, useCallback, useContext, useRef, useState } from 'react'

import {
  TooltipPlacementContext,
  type TooltipPlacement,
} from '../../../../ui/tooltip/src/placement'

export { TooltipPlacementContext as RowHintContext }

export type GroupPlacement = {
  side: 'top' | 'bottom'
  interactive: boolean
  alignOffset?: number
}
export interface CommandPlacement {
  side: (node: Element) => 'left' | 'right'
  observeAnchor: NonNullable<TooltipPlacement['observeAnchor']>
  watchGroupPlacement: (
    target: Element,
    panel: HTMLElement,
    gap: number,
    place: (placement: GroupPlacement) => void,
  ) => (() => void) | undefined
}

export const CommandPlacementContext = createContext<CommandPlacement | null>(
  null,
)

export function useRowHint(enabled: boolean, suppressed = false) {
  const strategy = useContext(CommandPlacementContext)
  const ref = useRef<HTMLDivElement>(null)
  const [side, setSide] = useState<TooltipPlacement['side']>()
  const onOpenChange = useCallback(
    (open: boolean) => {
      const node = ref.current
      if (!node || !open) {
        setSide(undefined)
        return
      }
      setSide(strategy?.side(node))
    },
    [strategy],
  )
  if (side && (!enabled || suppressed)) setSide(undefined)
  return {
    ref,
    hint: enabled
      ? { side, onOpenChange, observeAnchor: strategy?.observeAnchor }
      : null,
    visible: !!side,
  }
}

/** Keep the source command visible across the gap, including lazy menu triggers. */
export function useGroupHint(
  variant: 'row' | 'cell' | null,
  suppressed = false,
) {
  const strategy = useContext(CommandPlacementContext)
  const [visible, setVisible] = useState(false)
  const [placement, setPlacement] = useState<GroupPlacement>({
    side: 'top',
    interactive: false,
  })
  const placeGroup = useCallback(
    (next: GroupPlacement) =>
      setPlacement(prev =>
        prev.side === next.side &&
        prev.interactive === next.interactive &&
        prev.alignOffset === next.alignOffset
          ? prev
          : next,
      ),
    [],
  )
  if (visible && (suppressed || !variant)) setVisible(false)
  const observePanel = useCallback(
    (target: Element, panel: HTMLElement, gap: number) =>
      strategy?.watchGroupPlacement(target, panel, gap, placeGroup),
    [strategy, placeGroup],
  )
  const hint: TooltipPlacement | null = variant
    ? {
        ...placement,
        observePanel,
        observeAnchor: strategy?.observeAnchor,
        onOpenChange: setVisible,
      }
    : null
  return { hint, hintVisible: visible }
}

export function useMenuHint(variant: 'row' | 'cell', suppressed: boolean) {
  const row = useRowHint(variant === 'row', suppressed)
  const cell = useGroupHint(variant === 'cell' ? variant : null, suppressed)
  return variant === 'row'
    ? row
    : { ref: row.ref, hint: cell.hint, visible: cell.hintVisible }
}
