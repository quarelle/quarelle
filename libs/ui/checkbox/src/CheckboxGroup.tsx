import '../../theme/src/theme.css'
import { useFormReset } from '../../form/src/useFieldForm'
import { focusInvalid } from '../../form/src/validation'
import * as copy from '../../locale/src/messages'
import { uiText, useUiLocale } from '../../locale/src/UiLocaleProvider'
import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactElement,
} from 'react'
import { useSelectionFeedback } from '../../selection/src/SelectionFeedback'
import clsx from 'clsx'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'
import {
  selectionModel,
  type Limits,
  type Key,
} from '../../selection-model/src'
import { Checkbox as BuiltinCheckbox } from './Checkbox'
import { CheckboxContext } from './CheckboxContext'
import { useRoleComponent } from '../../roles/src/useRoleComponent'
import styles from './CheckboxGroup.module.css'

import {
  formValue,
  type GroupChildren,
  type GroupFormProps,
} from '../../selection/src/groupKeys'
/** Independent choices with one shared value and form validation.
 * Limit the selection with minSelected and maxSelected. A named group
 * submits one entry per key. Non-string keys require getFormValue and
 * the typed Item renderer. Native reset restores uncontrolled defaults.
 */
export type CheckboxGroupProps<K extends Key = string> = Limits &
  GroupFormProps<K> & {
    /** Accessible name. */
    'aria-label': string
    /** IDs of additional descriptions. */
    'aria-describedby'?: string
    /** Use CheckboxGroup.Item for string keys. For numeric, boolean, mixed or narrowed keys, provide a function that receives an Item typed to the group key. */
    children: GroupChildren<
      K,
      (props: CheckboxGroupItemProps<K>) => ReactElement
    >
    /** Receives the new array when selection changes. */
    onValueChange?: (value: K[]) => void
    /**
     * Prevents interaction.
     *
     * @defaultValue `false`
     */
    disabled?: boolean
    /**
     * Static indicators outside the tab order.
     *
     * @defaultValue `false`
     */
    readOnly?: boolean
    /** CSS class for the item container. */
    className?: string
    /**
     * Language for group messages.
     *
     * @defaultValue Provider, HTML lang, then en
     */
    lang?: string
  } & (
    | {
        /** Selected keys. Mutually exclusive with defaultValue. */
        value: readonly K[]
        defaultValue?: never
      }
    | {
        value?: never
        /**
         * Initial uncontrolled selection.
         *
         * @defaultValue `[]`
         */
        defaultValue?: readonly K[]
      }
  )
/** A single choice inside CheckboxGroup, optionally nested in layout elements. */
export interface CheckboxGroupItemProps<K extends Key = string> {
  /** Unique key. CheckboxGroup.Item takes a string. The supplied Item takes a key of type K. */
  value: K
  /** Visible text label. */
  children: string
  /**
   * Prevents interaction.
   *
   * @defaultValue `false`
   */
  disabled?: boolean
}

type Group = {
  checked: (key: Key) => boolean
  blocked: (key: Key) => boolean
  toggle: (key: Key) => void
  disabled?: boolean
  readOnly?: boolean
  stringOnly: boolean
  typed: boolean
  readOnlyLabel: (caption: string, checked: boolean) => string
  invalid: boolean
  description?: string
}
const CheckboxGroupContext = createContext<Group | null>(null)

function Item({
  value,
  children,
  disabled,
  typed = false,
}: CheckboxGroupItemProps<Key> & { typed?: boolean }) {
  const group = useContext(CheckboxGroupContext)
  const Checkbox = useRoleComponent(CheckboxContext, BuiltinCheckbox)
  if (!group) throw new Error('CheckboxGroup.Item requires a CheckboxGroup')
  if (group.typed !== typed)
    throw new Error('Use the Item provided by the typed CheckboxGroup')
  if (group.stringOnly && typeof value !== 'string')
    throw new Error(
      'Named CheckboxGroup requires getFormValue for non-string values',
    )
  const checked = group.checked(value)
  return (
    // eslint-disable-next-line react-hooks/static-components -- ADR 0243: существующий тип из карты ролей приложения.
    <Checkbox
      checked={checked}
      label={
        group.readOnly ? group.readOnlyLabel(children, checked) : undefined
      }
      disabled={disabled || group.disabled || group.blocked(value)}
      readOnly={group.readOnly}
      invalid={group.invalid}
      aria-describedby={group.description}
      onCheckedChange={() => group.toggle(value)}
    >
      {children}
    </Checkbox>
  )
}

function TypedItem(props: CheckboxGroupItemProps<Key>) {
  return <Item {...props} typed />
}

// A hidden input cannot reset to a different value. Native options keep
// separate current and initial selections, including their submission order.
function FormValues({
  name,
  disabled,
  current,
  initial,
}: {
  name: string
  disabled?: boolean
  current: string[]
  initial: string[]
}) {
  const ref = useRef<HTMLSelectElement>(null)
  useIsomorphicLayoutEffect(() => {
    const options = ref.current!.options
    for (let i = 0; i < options.length; i++) {
      const option = options[i]!
      option.defaultSelected = i >= current.length
      option.selected = i < current.length
    }
  })
  return (
    <select ref={ref} multiple hidden name={name} disabled={disabled}>
      {[...current, ...initial].map((value, index) => (
        <option key={index} value={value} />
      ))}
    </select>
  )
}

function Root(props: CheckboxGroupProps<string>): ReactElement
function Root<K extends Key>(props: CheckboxGroupProps<K>): ReactElement
function Root<K extends Key>(props: CheckboxGroupProps<K>) {
  const {
    children,
    disabled,
    readOnly,
    name,
    getFormValue,
    className,
    onValueChange,
  } = props
  const [{ local, touched }, setFormState] = useState(() => ({
    local: props.defaultValue ?? [],
    touched: false,
  }))
  function touch() {
    setFormState(state => (state.touched ? state : { ...state, touched: true }))
  }
  const field = useRef<HTMLDivElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const { lang: resolvedLang, ru } = useUiLocale(host, props.lang)
  const validation = useRef<HTMLInputElement>(null)
  const model = selectionModel<K>(props.value ?? local, props)
  const { description, issue, message, invalid, footer } = useSelectionFeedback(
    { ...props, lang: resolvedLang },
    model,
    touched,
    !!(disabled || readOnly),
  )
  const context: Group = {
    stringOnly: !!name && !getFormValue,
    typed: typeof children === 'function',
    readOnlyLabel(caption, checked) {
      return uiText(checked ? copy.checkedState : copy.uncheckedState, ru, {
        caption: caption.trim(),
      })
    },
    checked: key => model.has(key as K),
    blocked: key => model.blocked(key as K),
    disabled,
    readOnly,
    description,
    invalid,
    toggle(key) {
      if (disabled || readOnly) return
      const next = model.toggle(key as K)
      if (!next) return
      if (props.value === undefined)
        setFormState(state => ({ ...state, local: next }))
      onValueChange?.(next)
    },
  }
  useIsomorphicLayoutEffect(() => {
    validation.current?.setCustomValidity(issue ? message : '')
  }, [issue, message])
  // The validation anchor has an empty value. FormValues owns the keys.
  useFormReset(
    validation,
    () => {
      setFormState({ touched: false, local: props.defaultValue ?? [] })
    },
    undefined,
    '',
  )
  return (
    <div data-qrl-ui="" ref={host} lang={resolvedLang} className={styles.root}>
      <div
        role="group"
        ref={field}
        tabIndex={-1}
        aria-label={props['aria-label']}
        aria-describedby={description}
        aria-invalid={invalid || undefined}
        aria-disabled={disabled || undefined}
        className={clsx(styles.items, className)}
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) touch()
        }}
      >
        <CheckboxGroupContext.Provider value={context}>
          {typeof children === 'function' ? children(TypedItem) : children}
        </CheckboxGroupContext.Provider>
      </div>
      {footer}
      {/* The unnamed validation anchor participates in form validation, never in FormData. */}
      <input
        hidden
        tabIndex={-1}
        ref={validation}
        disabled={disabled || readOnly}
        onInvalid={event => {
          event.preventDefault()
          touch()
          const group = field.current
          if (group)
            focusInvalid(
              event.currentTarget,
              group.querySelector<HTMLElement>(
                '[role="checkbox"]:not([aria-disabled="true"],:disabled),input[type="checkbox"]:not(:disabled,[tabindex="-1"])',
              ) ?? group,
            )
        }}
      />
      {name && props.value === undefined ? (
        <FormValues
          name={name}
          disabled={disabled}
          current={Array.from(model.selected, key =>
            formValue(key, getFormValue),
          )}
          initial={Array.from(new Set(props.defaultValue), key =>
            formValue(key, getFormValue),
          )}
        />
      ) : (
        name &&
        Array.from(model.selected, key => (
          <input
            key={typeof key + ':' + String(key)}
            type="hidden"
            name={name}
            disabled={disabled}
            value={formValue(key, getFormValue)}
          />
        ))
      )}
    </div>
  )
}

const StringItem: (props: CheckboxGroupItemProps) => ReactElement = Item
export const CheckboxGroup = Object.assign(Root, { Item: StringItem })
