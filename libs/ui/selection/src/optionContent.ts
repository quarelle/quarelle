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
  /** Leading and trailing content and a description below the label. */
  getOptionContent?: (context: {
    option: O
    selected: boolean
    disabled: boolean
  }) => OptionContent | null
}
/** @inline */
export type ValuePresentation<O> =
  | {
      /** Allow multiple selections. */
      multiple: true
      getValueContent?: never
    }
  | {
      /**
       * Allow multiple selections.
       *
       * @defaultValue `false`
       */
      multiple?: false
      /** Leading content for a single selected value. */
      getValueContent?: (context: { option: O }) => ValueContent | null
    }
