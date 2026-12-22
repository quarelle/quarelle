import type { HTMLAttributes, MouseEvent, ReactNode } from 'react'

/** Confirmation requested by the grid or a plugin. */
export interface QuestionProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'title' | 'children'
> {
  /** Question shown to the user. */
  title: string
  /** Optional leading icon. */
  icon?: ReactNode
  /** Preferred placement of the answers. */
  layout?: 'inline' | 'stacked'
  confirmLabel: string
  declineLabel: string
  onConfirm: (event: MouseEvent<HTMLButtonElement>) => void
  onDecline: () => void
  /** Which answer discards data. */
  danger: 'confirm' | 'decline'
  /** Preferred initial focus when a question replaces the invoking control. */
  focusOnShow?: 'confirm' | 'decline'
}
