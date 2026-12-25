/**
 * Кнопка выпадающего списка (ADR 0183, PK13): при ожидании спиннер заменяет шеврон,
 * повторное нажатие при pending игнорируется. Триггер примитива — через `render`
 * (`<Select.Trigger render={<SelectTrigger />} />`), заглушка до загрузки списка — сама кнопка.
 */
import '../../theme/src/theme.css'
import { type ButtonHTMLAttributes, forwardRef, type ReactNode } from 'react'

import clsx from 'clsx'
import { ChevronDown } from 'lucide-react'

import { hasContent } from '../../composition/src/composition'
import {
  type ButtonStatesProps,
  useButtonStates,
} from '../../button-states/src'

import styles from './SelectTrigger.module.css'
/** Button for a popup whose owner manages selection and keyboard navigation.
 * Set pending to block repeat activation while preserving focus.
 */
export type SelectTriggerProps = ButtonHTMLAttributes<HTMLButtonElement> &
  ButtonStatesProps & {
    /**
     * Disable the trigger and skip it in the tab order.
     *
     * @defaultValue `false`
     */
    disabled?: ButtonHTMLAttributes<HTMLButtonElement>['disabled']
    /**
     * Button behavior in a form.
     *
     * @defaultValue `'button'`
     */
    type?: ButtonHTMLAttributes<HTMLButtonElement>['type']
    /** Indicate a refresh while keeping the list available. */
    'aria-busy'?: ButtonHTMLAttributes<HTMLButtonElement>['aria-busy']
    /** Whether the list is open. */
    'aria-expanded'?: ButtonHTMLAttributes<HTMLButtonElement>['aria-expanded']
    /** Type of popup. */
    'aria-haspopup'?: ButtonHTMLAttributes<HTMLButtonElement>['aria-haspopup']
    /** Accessible name including purpose and current value. */
    'aria-label'?: ButtonHTMLAttributes<HTMLButtonElement>['aria-label']
    /** Current value. */
    children?: ButtonHTMLAttributes<HTMLButtonElement>['children']
    /** Press handler. */
    onClick?: ButtonHTMLAttributes<HTMLButtonElement>['onClick']
  } & (
    | {
        /**
         * Trigger appearance.
         *
         * @defaultValue `'outline'`
         */
        variant?: 'outline'
        start?: never
      }
    | {
        /** Trigger appearance. */
        variant: 'ghost'
        /** Leading decoration. Requires explicit `variant="ghost"`. */
        start?: ReactNode
      }
  )
/** Display the current value and forward events and the ref to the underlying button. */
export const SelectTrigger = forwardRef<HTMLButtonElement, SelectTriggerProps>(
  (
    { variant = 'outline', start, pending, className, children, ...rest },
    forwardedRef,
  ) => {
    const states = useButtonStates(forwardedRef, pending, rest)
    return (
      <button
        type="button"
        {...rest}
        {...states.buttonProps}
        data-qrl-ui=""
        data-variant={variant}
        className={clsx(
          styles.trigger,
          variant === 'ghost' && styles.ghost,
          states.className,
          className,
        )}
      >
        {variant === 'ghost' && hasContent(start) && (
          <span className={styles.lead} aria-hidden data-select-trigger-icon="">
            {start}
          </span>
        )}
        <span className={styles.value}>{children}</span>
        <span className={styles.icon} aria-hidden>
          <ChevronDown data-icon="selectDown" width={14} height={14} />
        </span>
        {states.indicator}
      </button>
    )
  },
)

SelectTrigger.displayName = 'SelectTrigger'
