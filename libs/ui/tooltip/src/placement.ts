import { createContext } from 'react'

export interface TooltipPlacement {
  side?: 'top' | 'bottom' | 'left' | 'right'
  alignOffset?: number
  interactive?: boolean
  onOpenChange: (open: boolean) => void
  observeAnchor?: (
    anchor: Element,
    close: () => void,
  ) => (() => void) | undefined
  observePanel?: (
    anchor: Element,
    panel: HTMLElement,
    gap: number,
  ) => (() => void) | undefined
}

export const TooltipPlacementContext = createContext<TooltipPlacement | null>(
  null,
)
