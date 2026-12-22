import type { ContextType, ReactNode, Ref } from 'react'
import clsx from 'clsx'

import { HiddenButtonContext } from '../../../ui/icon-button/src/iconReveal'
import { RowHintContext, useGroupHint } from './tooltip/rowHint'

import './controls/cellControls/buttonVisibility.css'

/** Visibility of a control placed inside a grid cell. */
export interface CellActionProps {
  /** The control supplies its own accessible name and event handlers. */
  children: ReactNode
  /** Reveal on cell hover or keyboard focus. Set to false to keep the control visible. */
  revealOnHover?: boolean
}

/** Place a custom action beside or instead of a cell value using a component slot. */
export function CellAction({
  children,
  revealOnHover = true,
}: CellActionProps) {
  const { hint, hintVisible } = useGroupHint('cell')
  return (
    <ActionPlacement
      variant="cell"
      active={hintVisible || undefined}
      pinned={!revealOnHover}
      hint={hint}
      trigger={children}
    />
  )
}

interface ActionPlacementProps {
  variant: 'row' | 'cell'
  active?: boolean
  pinned?: boolean
  hint?: ContextType<typeof RowHintContext>
  hintRef?: Ref<HTMLDivElement>
  trigger: ReactNode
  children?: ReactNode
}

export function actionPlacementProps({
  variant,
  active,
  pinned,
}: Pick<ActionPlacementProps, 'variant' | 'active' | 'pinned'>) {
  const base = variant === 'row' ? 'row__button' : 'cell__button'
  return {
    className: clsx(base, !pinned && base + '--hidden'),
    'data-button-active': active,
  }
}

/** Keep portal nodes inside the action, but outside the trigger's hint scope. */
export function ActionPlacement({
  variant,
  active,
  pinned = false,
  hint,
  hintRef,
  trigger,
  children,
}: ActionPlacementProps) {
  return (
    <div ref={hintRef} {...actionPlacementProps({ variant, active, pinned })}>
      <HiddenButtonContext.Provider value={!pinned && !active}>
        {hint === undefined ? (
          trigger
        ) : (
          <RowHintContext.Provider value={hint}>
            {trigger}
          </RowHintContext.Provider>
        )}
      </HiddenButtonContext.Provider>
      {children}
    </div>
  )
}
