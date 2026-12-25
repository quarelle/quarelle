import '../../../theme/src/theme.css'
import { createElement, useContext, useId, useState } from 'react'
import { TextAreaContext } from '../text-area/TextAreaContext'
import { Maximize2 } from 'lucide-react'
import { Popover } from '../../../popup/src/popover/Popover'
import { TextArea } from '../text-area/TextArea'
import { inputValue, useTextDraft } from '../text/useTextControl'
import clsx from 'clsx'
import field from '../control/Field.module.css'
import layout from '../layout/FieldLayout.module.css'
import styles from './TextAreaPopover.module.css'
/** One-line preview with an anchored multiline editor. */
export interface TextAreaPopoverProps {
  /** Preview and editor label. */
  label: string
  /** Current text, including edits. */
  value: string
  /** Updates the value on input and rollback. */
  onValueChange?: (value: string) => void
  /** Receives changed text on dismissal. */
  onValueCommitted?: (value: string) => void
  /** Hint when empty. */
  placeholder?: string
  /**
   * Width in pixels or trigger to match the button.
   *
   * @defaultValue `400`
   */
  width?: number | 'trigger'
  /**
   * Maximum panel height in pixels.
   *
   * @defaultValue `320`
   */
  maxHeight?: number
  /**
   * Visible editor rows.
   *
   * @defaultValue `6`
   */
  rows?: number
  /**
   * Allows opening and copying only.
   *
   * @defaultValue `false`
   */
  readOnly?: boolean
  /**
   * Prevents opening.
   *
   * @defaultValue `false`
   */
  disabled?: boolean
}
/** Edit multiline text without expanding the surrounding row. */
export function TextAreaPopover({
  label,
  value,
  onValueChange,
  onValueCommitted,
  placeholder,
  width = 400,
  maxHeight = 320,
  rows = 6,
  readOnly,
  disabled,
}: TextAreaPopoverProps) {
  const Editor = useContext(TextAreaContext) ?? TextArea
  const id = useId()
  const [session, setSession] = useState<'edit' | 'view' | null>(null)
  const { draft, beginEdit, setDraft } = useTextDraft(value, 'textarea')
  const mode = readOnly ? 'view' : 'edit'
  if (session && (disabled || session !== mode)) {
    setSession(null)
    setDraft(null)
  }
  function close(cancel: boolean) {
    setDraft(null)
    setSession(null)
    if (!draft || readOnly || disabled) return
    if (inputValue(draft.initial, 'textarea') === inputValue(value, 'textarea'))
      return
    if (cancel) onValueChange?.(draft.initial)
    else onValueCommitted?.(value)
  }
  return (
    <div className={layout.layout}>
      <label id={id} className={layout.header} htmlFor={id + '-button'}>
        {label}
      </label>
      <Popover
        open={session !== null}
        onEscape={() => close(true)}
        onOpenChange={next => {
          if (!next) {
            close(false)
            return
          }
          if (disabled) return
          setSession(mode)
        }}
      >
        <Popover.Trigger>
          <button
            type="button"
            className={clsx(field.field, styles.noteTrigger)}
            id={id + '-button'}
            aria-labelledby={id + ' ' + id + '-value'}
            disabled={disabled}
            data-readonly={readOnly || undefined}
          >
            <span
              id={id + '-value'}
              data-placeholder={!value.trim() || undefined}
            >
              {value.trim() || placeholder}
            </span>
            <Maximize2 size={16} aria-hidden="true" />
          </button>
        </Popover.Trigger>
        <Popover.Content label={label} width={width} maxHeight={maxHeight}>
          {createElement(Editor, {
            label,
            rows,
            value,
            placeholder,
            readOnly,
            disabled,
            onValueChange: next => {
              beginEdit()
              onValueChange?.(next)
            },
            onKeyDown: event => {
              if (event.key !== 'Escape' || event.nativeEvent.isComposing)
                return
              event.preventDefault()
              event.stopPropagation()
              close(true)
            },
          })}
        </Popover.Content>
      </Popover>
    </div>
  )
}
