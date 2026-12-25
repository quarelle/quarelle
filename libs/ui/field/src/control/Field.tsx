import { FieldContext } from './FieldContext'
import type { FieldProps } from './fieldProps'
import '../../../theme/src/theme.css'
import type { HTMLAttributes, Ref, ContextType } from 'react'
import { useContext, forwardRef, useRef, useState } from 'react'
import { useIsomorphicLayoutEffect } from '../../../../runtime/react/src/useIsomorphicLayoutEffect'
import { Tooltip } from '../../../tooltip/src'

import { useRender } from '@base-ui/react/use-render'
import clsx from 'clsx'

import styles from './Field.module.css'
import errorStyles from './FieldError.module.css'

export type { FieldProps } from './fieldProps'

export const Field = forwardRef<HTMLInputElement, FieldProps>((props, ref) => {
  const { start, end, render, invalid, className, ...rest } = props
  const input = useRender({
    render,
    ref,
    defaultTagName: 'input',
    props: {
      ...rest,
      'data-qrl-ui': '',
      'aria-invalid': invalid || rest['aria-invalid'] || undefined,
      className: clsx(styles.field, className),
    },
  })
  // Keep the input at the same position even when a slot prop is added or omitted.
  const framed = 'start' in props || 'end' in props
  return (
    <span
      data-qrl-ui={framed ? '' : undefined}
      className={framed ? styles.frame : styles.plain}
      data-field-frame={framed ? '' : undefined}
    >
      {framed && <span>{start}</span>}
      {input}
      {framed && <span>{end}</span>}
    </span>
  )
})
Field.displayName = 'Field'

// Only grid-owned inputs opt in. A standalone Field can safely be used inside an adapter.
export const RoleField = forwardRef<HTMLInputElement, FieldProps>(
  (props, ref) => useRoleField(props, ref, useContext(FieldContext)),
)
RoleField.displayName = 'RoleField'

export function useRoleField(
  props: FieldProps,
  ref: Ref<HTMLInputElement>,
  adapter: ContextType<typeof FieldContext>,
) {
  const Control = adapter ?? Field
  const { render, start, end, invalid, ...rest } = props
  // Keep the original presence of start/end for Field's framed vs plain layout.
  // eslint-disable-next-line react-hooks/static-components -- Stable per-grid component (ADR 0243).
  const view = <Control {...(adapter ? { start, end, invalid } : props)} />
  // Only the built-in Field consumes render itself. For adapters the composite
  // owns the keyboard bindings and passes its merged native props to the view.
  const composite = adapter && render
  return useRender({
    ref,
    render: composite ?? view,
    props: adapter
      ? {
          ...rest,
          'aria-invalid': invalid || rest['aria-invalid'] || undefined,
          ...(composite && { render: view }),
        }
      : undefined,
  })
}

export interface FieldErrorProps extends HTMLAttributes<HTMLSpanElement> {
  /** ID referenced by the affected fields. */
  id?: HTMLAttributes<HTMLSpanElement>['id']
  /** Use alert to announce a new error. */
  role?: HTMLAttributes<HTMLSpanElement>['role']
  /** Validation message. */
  children?: HTMLAttributes<HTMLSpanElement>['children']

  /**
   * Limits the message to one line and shows a tooltip only when clipped.
   *
   * @defaultValue `false`
   */
  compact?: boolean
}
/** Error message below a field. Reference its `id` from the field's `aria-describedby`. */
export const FieldError = ({
  compact,
  className,
  ...rest
}: FieldErrorProps) => {
  const ref = useRef<HTMLSpanElement>(null)
  const [hint, setHint] = useState('')
  useIsomorphicLayoutEffect(() => {
    const node = ref.current
    if (!compact || !node) return
    const measure = () =>
      setHint(
        node.scrollWidth > node.clientWidth ? (node.textContent ?? '') : '',
      )
    measure()
    const size = new ResizeObserver(measure)
    size.observe(node)
    // A child can update its text without rerendering FieldError or resizing the line.
    const text = new MutationObserver(measure)
    text.observe(node, { childList: true, characterData: true, subtree: true })
    return () => {
      size.disconnect()
      text.disconnect()
    }
  }, [compact])

  const message = (
    <span
      ref={ref}
      tabIndex={compact && hint ? 0 : undefined}
      {...rest}
      data-qrl-ui=""
      data-compact={compact || undefined}
      className={clsx(errorStyles.error, className)}
    />
  )
  return compact ? (
    <Tooltip title={hint} overflowOnly side="bottom">
      {message}
    </Tooltip>
  ) : (
    message
  )
}
