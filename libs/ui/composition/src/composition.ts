import type { ReactNode } from 'react'

/** Optional, non-interactive content in reading order. */
export interface InlineComposition {
  /** Content before the main label. */
  start?: ReactNode
  /** Content after the main label. */
  end?: ReactNode
}

/** Zero is meaningful. Null, booleans and empty strings do not occupy space. */
export const hasContent = (node: ReactNode) =>
  node != null && typeof node !== 'boolean' && node !== ''

// PopupItem reserves a column for an explicit null icon in grid menus.
export const optionalContent = (node: ReactNode) =>
  hasContent(node) ? node : undefined
