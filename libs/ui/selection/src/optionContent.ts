import type { ReactNode } from 'react'

/** Non-interactive additions to a list item. The label remains plain text. */
export type OptionContent = {
  start?: ReactNode
  description?: string
  end?: ReactNode
}

/** Decoration before the selected label in a single-value field. */
export type ValueContent = { start?: ReactNode }

/** @inline */
export type OptionPresentation<O> = {
  /** Called for rendered options, including the overscan window. */
  getOptionContent?: (context: {
    option: O
    selected: boolean
    disabled: boolean
  }) => OptionContent | null
}

/** @inline */
export type ValuePresentation<O> =
  | { multiple: true; getValueContent?: never }
  | {
      multiple?: false
      getValueContent?: (context: { option: O }) => ValueContent | null
    }
