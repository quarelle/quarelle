import * as copy from '../../locale/src/messages'
import '../../theme/src/theme.css'
import type {
  ReactElement,
  RefAttributes,
  ForwardRefExoticComponent,
} from 'react'
import {
  createContext,
  forwardRef,
  useContext,
  useId,
  useRef,
  useState,
} from 'react'
import { Radio as BaseRadio } from '@base-ui/react/radio'
import { RadioGroup as BaseGroup } from '@base-ui/react/radio-group'
import type {
  ChoiceAttributes,
  ChoiceChangeDetails,
  ChoiceRootProps,
} from '../../selection/src/choiceProps'
import clsx from 'clsx'

import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'
import { useFormReset } from '../../form/src/useFieldForm'
import { useCheckInput } from '../../form/src/useCheckInput'
import { focusInvalid, registerEdit } from '../../form/src/validation'
import { uiText, useUiLocale } from '../../locale/src/UiLocaleProvider'
import { selectionMessage } from '../../selection/src/SelectionFeedback'
import { available, radioItems, useRadioNavigation } from './useRadioNavigation'
import type { Key } from '../../selection-model/src'
import {
  formValue,
  type GroupChildren,
  type GroupFormProps,
} from '../../selection/src/groupKeys'
import styles from './Radio.module.css'
/** One shared selection. Set value and onValueChange or use defaultValue.
 * A named group with non-string keys requires getFormValue and the typed
 * Item renderer. Selection callbacks receive the original key.
 */
export type RadioGroupProps<Value extends Key = string> =
  ChoiceAttributes<HTMLDivElement> &
    GroupFormProps<Value> & {
      /** Accessible name. */
      'aria-label'?: ChoiceAttributes<HTMLDivElement>['aria-label']
      /** IDs of elements that provide the accessible name. */
      'aria-labelledby'?: ChoiceAttributes<HTMLDivElement>['aria-labelledby']

      /** ID of the associated form. */
      form?: string
      /** Selected value when controlled by the application. */
      value?: Value
      /** Initial uncontrolled selection. */
      defaultValue?: Value
      /** Receives (value, details) with the original key. Call details.cancel() before returning to keep the previous selection. */
      onValueChange?: (value: Value, details: ChoiceChangeDetails) => void
      /** String RadioGroup.Item options or a function receiving a typed Item. */
      children: GroupChildren<
        Value,
        ForwardRefExoticComponent<
          RadioGroupItemProps<Value> & RefAttributes<HTMLSpanElement>
        >
      >
      /** CSS class for the root element. */
      className?: string
    }

type Options = {
  resetTo: Key | undefined
  typed: boolean
  named: boolean
  encode?: (key: Key) => string
  keys: Map<string, Key>
}
const GroupContext = createContext<Options | null>(null)
/** A group of mutually exclusive options. Give it an accessible name via aria-label or aria-labelledby. */
function Root(props: RadioGroupProps<string>): ReactElement
function Root<Value extends Key>(props: RadioGroupProps<Value>): ReactElement
function Root<Value extends Key>({
  getFormValue,
  className,
  children,
  value,
  defaultValue,
  onValueChange,
  ...props
}: RadioGroupProps<Value>) {
  const group = useRadioNavigation()
  const [keys] = useState(() => new Map<string, Key>())
  const encode =
    props.name && getFormValue
      ? (key: Key) => formValue(key as Value, getFormValue)
      : undefined
  const anchor = useRef<HTMLInputElement>(null)
  const [local, setLocal] = useState(() => defaultValue)
  const controlled = value !== undefined
  const selected = controlled ? value : local
  const [reported, setReported] = useState(false)
  const { ru, messages } = useUiLocale(group, props.lang)
  const issueId = useId()
  const message = props.readOnly
    ? uiText(copy.readOnlyRadio, ru)
    : (messages.selectOne ?? uiText(copy.selectOne_Radio, ru))

  useFormReset(
    anchor,
    () => {
      setReported(false)
      if (!controlled) setLocal(() => defaultValue)
    },
    props.form,
  )

  useIsomorphicLayoutEffect(() => {
    const input = anchor.current
    const root = group.current
    if (!input || !root || !props.required || props.disabled) return
    const validate = () => {
      // reset() updates native inputs before React re-renders the group.
      const missing =
        input.form &&
        Element.prototype.hasAttribute.call(input.form, 'data-qrl-form') &&
        !Array.from(
          root.querySelectorAll('input[type="radio"]:checked:enabled'),
        ).some(item => item.closest('[role="radiogroup"]') === root)
      input.setCustomValidity(missing ? message : '')
      if (reported && !missing) setReported(false)
    }
    validate()
    return registerEdit(input, validate)
  })

  const invalid = reported && props.required && !props.disabled
  return (
    <>
      <BaseGroup<Key | null>
        {...props}
        ref={group}
        value={selected == null ? null : encode ? encode(selected) : selected}
        onValueChange={(next, details) => {
          if (next === null) return
          // Native radios submit the encoded string, application events use the original key.
          const key = encode ? keys.get(String(next)) : next
          if (key === undefined) return
          const choice = key as Value
          onValueChange?.(choice, details)
          if (!controlled && !details.isCanceled) setLocal(() => choice)
        }}
        aria-invalid={invalid || props['aria-invalid']}
        aria-describedby={
          invalid
            ? [props['aria-describedby'], issueId].filter(Boolean).join(' ')
            : props['aria-describedby']
        }
        data-qrl-ui=""
        className={clsx(styles.group, className)}
      >
        <input
          hidden
          tabIndex={-1}
          ref={anchor}
          form={props.form}
          disabled={!props.required || props.disabled}
          onInvalid={event => {
            const root = group.current
            if (!root) return
            event.preventDefault()
            setReported(true)
            focusInvalid(event.currentTarget, radioItems(root).find(available))
          }}
        />
        <GroupContext.Provider
          value={{
            resetTo: controlled ? value : defaultValue,
            typed: typeof children === 'function',
            named: !!props.name,
            encode,
            keys,
          }}
        >
          {typeof children === 'function' ? children(TypedItem) : children}
        </GroupContext.Provider>
      </BaseGroup>
      {invalid && selectionMessage(issueId, message, true)}
    </>
  )
}

export interface RadioGroupItemProps<
  Value extends Key = string,
> extends ChoiceRootProps {
  /** Accessible name. */
  'aria-label'?: ChoiceRootProps['aria-label']

  /** Value reported to the group when selected. */
  value: Value
  /** CSS class for the root element. */
  className?: string
}
/** One option in a RadioGroup. The group owns the selected value. */
const Option = forwardRef<
  HTMLSpanElement,
  RadioGroupItemProps<Key> & { typed?: boolean }
>(({ className, children, typed = false, ...rest }, ref) => {
  const caption = children?.trim()
  const uid = useId()
  const id = rest.id ?? (caption ? uid : undefined)
  const group = useContext(GroupContext)
  if (group && group.typed !== typed)
    throw new Error('Use the Item provided by the typed RadioGroup')
  const key = rest.value
  const encoded = group?.named
    ? (group.encode?.(key) ?? formValue(key))
    : undefined
  const keys = group?.encode ? group.keys : undefined
  useIsomorphicLayoutEffect(() => {
    if (!keys || encoded === undefined) return
    if (keys.has(encoded))
      throw new Error('RadioGroup requires unique form values')
    keys.set(encoded, key)
    return () => {
      keys.delete(encoded)
    }
  }, [keys, encoded, key])
  const resetTo = group?.resetTo
  const { inputRef } = useCheckInput(rest.value === resetTo, rest.inputRef)
  const option = (
    <BaseRadio.Root
      {...rest}
      value={encoded ?? key}
      id={id}
      inputRef={!group ? rest.inputRef : inputRef}
      ref={ref}
      className={clsx(styles.radio, className)}
    >
      <BaseRadio.Indicator
        keepMounted
        className={styles.dot}
        data-radio-dot=""
      />
    </BaseRadio.Root>
  )
  if (!group && !caption) return option
  return (
    <span className={caption ? styles.label : styles.bare}>
      {option}
      {caption && (
        <label htmlFor={id}>
          <span>{caption}</span>
        </label>
      )}
    </span>
  )
})
Option.displayName = 'Radio'
export const Radio: ForwardRefExoticComponent<
  RadioGroupItemProps<Key> & RefAttributes<HTMLSpanElement>
> = Option
const TypedItem = forwardRef<HTMLSpanElement, RadioGroupItemProps<Key>>(
  (props, ref) => <Option {...props} ref={ref} typed />,
)
TypedItem.displayName = 'RadioGroup.Item'
const StringItem: ForwardRefExoticComponent<
  RadioGroupItemProps & RefAttributes<HTMLSpanElement>
> = Radio
/** Single selection among RadioGroup.Item options. */
export const RadioGroup = Object.assign(Root, { Item: StringItem })
