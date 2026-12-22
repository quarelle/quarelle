import type { FieldInfo } from '../control/fieldProps'
import { useFieldMessage } from './useFieldMessage'
import {
  useId,
  type ReactNode,
  type KeyboardEventHandler,
  type FocusEventHandler,
} from 'react'
import { FieldError } from '../control/Field'
import styles from './FieldLayout.module.css'

export type { FieldInfo } from '../control/fieldProps'

type Control = {
  id: string
  required?: boolean
  'aria-describedby'?: string
  invalid: boolean
}

// ADR 0285. Control-specific state stays outside the common markup.
export function FieldLayout({
  id,
  label,
  description,
  error,
  required,
  'aria-describedby': external,
  counter,
  groupLabelId,
  children,
  onBlur,
  onKeyDown,
}: FieldInfo & {
  groupLabelId?: string
  counter?: string
  children: (props: Control) => ReactNode
  onBlur?: FocusEventHandler<HTMLDivElement>
  onKeyDown?: KeyboardEventHandler<HTMLDivElement>
}) {
  const errorBox = useFieldMessage(error)
  const hintBox = useFieldMessage(description)
  const uid = useId()
  const controlId = id ?? uid
  const descriptionId = description ? uid + '-description' : undefined
  const issue = error ? uid + '-error' : undefined
  const counterId = counter ? uid + '-count' : undefined
  const describedBy =
    [issue, descriptionId, counterId, external].filter(Boolean).join(' ') ||
    undefined
  return (
    <div
      data-qrl-ui=""
      className={styles.layout}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
    >
      <div className={styles.header}>
        {groupLabelId ? (
          <span id={groupLabelId}>{label}</span>
        ) : (
          <label htmlFor={controlId}>
            {label}
            {required && (
              <span aria-hidden="true" className={styles.required}>
                {' '}
                *
              </span>
            )}
          </label>
        )}
        {counter && (
          <span id={counterId} className={styles.counter}>
            {counter}
          </span>
        )}
      </div>
      {children({
        id: controlId,
        required,
        invalid: !!error,
        'aria-describedby': describedBy,
      })}
      <div {...errorBox}>
        {error && (
          <FieldError id={issue} role="alert">
            {error}
          </FieldError>
        )}
      </div>
      <div {...hintBox}>
        {description && (
          <span id={descriptionId} className={styles.description}>
            {description}
          </span>
        )}
      </div>
    </div>
  )
}
