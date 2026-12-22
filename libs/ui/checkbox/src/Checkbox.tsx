import type { CheckboxProps } from './checkboxProps'
/** Флажок выбора и статическое значение для чтения (ADR 0260, 0261, 0313). */
import '../../theme/src/theme.css'
import type { Ref } from 'react'
import { forwardRef, useId } from 'react'

import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox'
import clsx from 'clsx'

import { CheckboxIcon, CheckboxView } from './CheckboxView'
import { useCheckInput } from '../../form/src/useCheckInput'
import { Tooltip } from '../../tooltip/src'

import styles from './Checkbox.module.css'

export type { CheckboxProps } from './checkboxProps'

export const Checkbox = forwardRef<HTMLElement, CheckboxProps>(
  (
    {
      checked,
      indeterminate,
      disabled,
      children,
      label,
      tooltip,
      readOnly,
      tabIndex,
      invalid,
      className,
      onCheckedChange,
      ...rest
    },
    ref,
  ) => {
    const captionId = useId()
    const controlId = captionId + '-control'
    const { inputRef } = useCheckInput(checked)
    const caption = children?.trim()
    const name = label ?? caption
    const separateName = label && label !== caption
    if (readOnly) {
      const view = (
        <CheckboxView
          elementRef={ref as Ref<HTMLSpanElement>}
          checked={checked}
          indeterminate={indeterminate}
          label={name}
          className={className}
        />
      )
      if (!caption) return view
      return (
        <span data-qrl-ui="" className={styles.label}>
          {view}
          <span aria-hidden="true">{caption}</span>
        </span>
      )
    }

    return (
      <Tooltip interactive={false} title={tooltip} longPress>
        <span
          data-qrl-ui=""
          className={
            caption
              ? clsx(styles.label, !disabled && styles.interactive)
              : styles.host
          }
        >
          <BaseCheckbox.Root
            inputRef={inputRef}
            id={caption ? controlId : undefined}
            {...rest}
            ref={ref as Ref<HTMLSpanElement>}
            className={clsx(styles.checkbox, className)}
            checked={checked}
            indeterminate={indeterminate}
            onCheckedChange={(next, details) => {
              onCheckedChange?.(next, details?.event)
            }}
            disabled={disabled}
            {...(tabIndex === undefined ? {} : { tabIndex })}
            aria-label={caption ? undefined : label}
            aria-labelledby={caption ? captionId : undefined}
            aria-invalid={invalid || undefined}
          >
            <BaseCheckbox.Indicator
              keepMounted
              aria-hidden="true"
              className={clsx(styles.indicator, styles.marks)}
            >
              <CheckboxIcon
                animated
                checked={checked}
                indeterminate={indeterminate}
              />
            </BaseCheckbox.Indicator>
          </BaseCheckbox.Root>
          {caption && (
            <label htmlFor={controlId}>
              {separateName && (
                <span hidden id={captionId}>
                  {label}
                </span>
              )}
              <span id={separateName ? undefined : captionId}>{caption}</span>
            </label>
          )}
        </span>
      </Tooltip>
    )
  },
)
Checkbox.displayName = 'Checkbox'
