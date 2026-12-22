import type { SwitchProps } from './switchProps'
import '../../theme/src/theme.css'
import { forwardRef, useId, useRef, useState } from 'react'

import { Switch as BaseSwitch } from '@base-ui/react/switch'
import clsx from 'clsx'

import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'
import { useForwardedNode } from '../../../runtime/react/src/assignRef'
import { useUiLocale } from '../../locale/src/UiLocaleProvider'
import { useFormReset } from '../../form/src/useFieldForm'
import { useCheckInput } from '../../form/src/useCheckInput'
import { focusInvalid } from '../../form/src/validation'
import { selectionMessage } from '../../selection/src/SelectionFeedback'
import styles from './Switch.module.css'

export type { SwitchProps } from './switchProps'

/**
 * A switch built on Base UI (the foundation of shadcn). Styled with our set of CSS variables
 * (--qrl-comp-switch-*).
 */
export const Switch = forwardRef<HTMLElement, SwitchProps>(
  (
    {
      children,
      className,
      checked,
      defaultChecked = false,
      onCheckedChange,
      inputRef: externalInput,
      uncheckedValue,
      ...rest
    },
    ref,
  ) => {
    const uid = useId()
    const caption = children?.trim()
    const id = rest.id ?? (caption ? uid : undefined)
    const [local, setLocal] = useState(defaultChecked)
    const value = checked ?? local
    const baseline = checked ?? defaultChecked
    const { input, inputRef } = useCheckInput(baseline, externalInput)
    const { inputRef: inverseRef } = useCheckInput(!baseline)
    const root = useRef<HTMLElement>(null)
    const rootRef = useForwardedNode(root, ref)
    const { messages, ru } = useUiLocale(input, rest.lang)
    const [reported, setReported] = useState(false)
    const invalid = reported && rest.required && !value && !rest.disabled
    const errorId = uid + '-error'

    useFormReset(
      input,
      () => {
        setReported(false)
        if (checked === undefined) setLocal(defaultChecked)
      },
      rest.form,
    )

    useIsomorphicLayoutEffect(() => {
      const node = input.current
      if (!node || !rest.required) return
      function report() {
        if (!node?.form?.hasAttribute('data-qrl-form')) return
        setReported(true)
        focusInvalid(node, root.current)
      }
      node.addEventListener('invalid', report)
      return () => node.removeEventListener('invalid', report)
    }, [input, rest.required])

    const requiredText =
      messages.required ??
      (ru ? 'Включите переключатель.' : 'Turn on this switch.')
    const reason = rest.readOnly
      ? ru
        ? 'Переключатель должен быть включён, но доступен только для чтения.'
        : 'This switch must be on, but it is read-only.'
      : requiredText

    return (
      <>
        <span data-qrl-ui="" className={caption ? styles.label : styles.host}>
          <BaseSwitch.Root
            {...rest}
            ref={rootRef}
            inputRef={inputRef}
            id={id}
            checked={value}
            onCheckedChange={(next, details) => {
              onCheckedChange?.(next, details)
              if (!details.isCanceled && checked === undefined) setLocal(next)
            }}
            aria-invalid={invalid || rest['aria-invalid']}
            aria-describedby={
              invalid
                ? [rest['aria-describedby'], errorId].filter(Boolean).join(' ')
                : rest['aria-describedby']
            }
            className={
              typeof className === 'function'
                ? state => clsx(styles.switch, className(state))
                : clsx(styles.switch, className)
            }
          >
            <BaseSwitch.Thumb className={styles.thumb} data-switch-thumb="" />
          </BaseSwitch.Root>
          {caption && (
            <label htmlFor={id}>
              <span>{caption}</span>
            </label>
          )}
        </span>
        {/* The inverse checkbox resets with the primary input before FormData is read. */}
        {rest.name && uncheckedValue !== undefined && (
          <input
            hidden
            aria-hidden="true"
            tabIndex={-1}
            ref={inverseRef}
            type="checkbox"
            readOnly
            name={rest.name}
            form={rest.form}
            checked={!value}
            disabled={rest.disabled}
            value={uncheckedValue}
          />
        )}
        {invalid && selectionMessage(errorId, reason, true)}
      </>
    )
  },
)

Switch.displayName = 'Switch'
