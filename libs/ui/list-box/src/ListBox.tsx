import '../../theme/src/theme.css'
import type { OptionPresentation } from '../../selection/src/optionContent'
import {
  useCollectionPresentation,
  type CollectionPresentation,
} from '../../selection/src/useCollectionPresentation'
import { focusInvalid } from '../../form/src/validation'
import { useUiLocale } from '../../locale/src/UiLocaleProvider'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'
import { useSelectionFeedback } from '../../selection/src/SelectionFeedback'
import { useId, useRef, useState } from 'react'
import { useListBoxRows, keyOf, type ListBoxOption } from './useListBoxRows'
import { OptionRow } from './OptionRow'
import {
  collectionState,
  type CollectionProps,
} from '../../selection/src/collection'
import { searchSkeleton } from './ListBoxSkeleton'
import { CollectionStatus } from './CollectionStatus'
import { isKeyboardInput } from '../../tooltip/src/Tooltip'
import clsx from 'clsx'
import scrollStyles from '../../popup/src/scroll/scrollFade.module.css'
import styles from './ListBox.module.css'

import {
  selectionModel,
  type Key,
  type SelectionProps,
} from '../../selection-model/src'
export type { ListBoxOption } from './useListBoxRows'
/** @inline */
type Props = {
  options: readonly ListBoxOption<Key>[]
  /** ID referenced by the search field. */
  id?: string
  /**
   * Options are updating and remain selectable.
   *
   * @defaultValue `false`
   */
  busy?: boolean
  /**
   * Language of selection messages.
   *
   * @defaultValue Provider, HTML lang, then en
   */
  lang?: string
  /** Accessible list name. */
  label: string
  /** IDs of elements that describe the list. */
  'aria-describedby'?: string
  /** Application validation error. */
  'aria-invalid'?: boolean
}
/** @inline */
type ListOptions = Props &
  CollectionProps & {
    /**
     * Text to highlight in option labels.
     *
     * @defaultValue `''`
     */
    query?: string
    /**
     * Render a window of a long list.
     *
     * @defaultValue `false`
     */
    virtualized?: boolean
  }
/** A controlled, optionally virtualized list of selectable options.
 * With multiple, value and onValueChange use arrays. Use minSelected
 * and maxSelected to constrain the number of selected keys.
 * Use getOptionContent for non-interactive start, description and end content.
 */
export type ListBoxProps<
  K extends Key = string,
  O extends ListBoxOption<K> = ListBoxOption<K>,
> = Omit<ListOptions, 'options'> & {
  /** Options in display order. */
  options: readonly (O & ListBoxOption<K>)[]
} & SelectionProps<K> &
  OptionPresentation<O>
function hasStatus(props: CollectionProps) {
  return (
    props.loadingState !== undefined ||
    props.resultsQuery !== undefined ||
    !!props.onLoadMore
  )
}
/** Navigate with arrows and select with Enter or Space. */
export function ListBox<
  K extends Key = string,
  O extends ListBoxOption<K> = ListBoxOption<K>,
>(props: ListBoxProps<K, O>) {
  const presentation = useCollectionPresentation(
    props,
    props.query ?? '',
    !props.options.length && hasStatus(props),
  )
  return <ListBoxView<K, O> {...props} presentation={presentation} />
}
/** Internal popup adapter. The editor owns Enter for committing the draft. */
export function ListBoxView<
  K extends Key,
  O extends ListBoxOption<K> = ListBoxOption<K>,
>(
  props: ListBoxProps<K, O> & {
    presentation?: CollectionPresentation
    selection?: ReturnType<typeof selectionModel<K>>
    saving?: boolean
    surface?: 'filter' | 'editor' | 'select'
    testId?: string
    onChoose?: () => void
  },
) {
  const { options, label, virtualized, query = '', multiple } = props
  const { loading, locked, stale } = collectionState(props, query, props.saving)
  const { presentation } = props
  const generated = useId()
  const id = props.id ?? generated
  const selection =
    props.selection ??
    selectionModel<K>(
      props.multiple ? props.value : [],
      props.multiple ? props : {},
    )
  const [touched, setTouched] = useState(false)
  const host = useRef<HTMLDivElement>(null)
  const { lang: resolvedLang } = useUiLocale(host, props.lang)
  const validation = useRef<HTMLInputElement>(null)
  const { description, issue, message, invalid, footer } = useSelectionFeedback(
    { ...props, lang: resolvedLang },
    selection,
    touched,
    props.surface === 'select',
  )
  useIsomorphicLayoutEffect(() => {
    validation.current?.setCustomValidity(issue ? message : '')
  }, [issue, message])
  useIsomorphicLayoutEffect(() => {
    const form = validation.current?.form
    if (!form) return
    const reset = (event: Event) =>
      queueMicrotask(() => {
        if (!event.defaultPrevented) setTouched(false)
      })
    form.addEventListener('reset', reset)
    return () => form.removeEventListener('reset', reset)
  }, [multiple, props.minSelected, props.maxSelected, props.required])

  const {
    ref,
    scroller,
    navigate,
    hint,
    rows,
    active,
    setCurrent,
    height,
    tail,
    measureRow,
  } = useListBoxRows(
    { ...props, customRows: !!props.getOptionContent },
    props.multiple ? (props.value[0] ?? null) : props.value,
    selection.isDisabled,
  )
  function choose(item: ListBoxOption<K>) {
    if (locked || selection.isDisabled(item)) return
    setCurrent(item.value)
    if (props.multiple) {
      const next = selection.toggle(item.value)
      if (next) props.onValueChange(next)
    } else {
      if (props.value !== item.value) props.onValueChange(item.value)
      props.onChoose?.()
    }
  }
  const status = presentation && !props.surface && hasStatus(props) && (
    <CollectionStatus
      presentation={presentation}
      source={props}
      query={query}
      lang={resolvedLang}
      empty={!options.length}
      returnFocus={() => ref.current?.focus({ preventScroll: true })}
    />
  )
  return (
    <div
      data-qrl-ui=""
      ref={host}
      lang={resolvedLang}
      className={props.surface ? styles.embedded : styles.root}
    >
      <div className={props.surface ? styles.embedded : styles.frame}>
        <div
          id={id}
          data-testid={props.testId}
          data-popup-scroller={props.surface ? '' : undefined}
          aria-busy={props.busy || props.saving || loading || undefined}
          onFocus={() => {
            if (isKeyboardInput() && !stale) hint.keyboard()
          }}
          onBlur={() => {
            hint.dismiss()
            setTouched(true)
          }}
          onKeyDownCapture={hint.onKeyDownCapture}
          ref={scroller}
          role="listbox"
          aria-label={label}
          aria-describedby={description}
          aria-invalid={invalid || props['aria-invalid']}
          aria-required={selection.min > 0 || undefined}
          aria-multiselectable={multiple || undefined}
          aria-activedescendant={
            stale || active < 0 ? undefined : id + '-' + active
          }
          tabIndex={status && !options.length ? -1 : 0}
          className={clsx(scrollStyles.scrollFade, styles.window)}
          onKeyDown={event => {
            if (
              event.key === ' ' ||
              (event.key === 'Enter' && props.surface !== 'editor')
            ) {
              event.preventDefault()
              const item = options[active]
              if (item && !event.repeat) choose(item)
            } else if (!stale) navigate(event)
          }}
        >
          <div
            ref={options.length ? presentation?.result : undefined}
            className={styles.rows}
            style={{ height }}
          >
            {presentation?.skeleton && !!options.length && searchSkeleton()}
            {rows.map(({ index, start }, position) => {
              const item = options[index]!
              const selected = multiple
                ? selection.has(item.value)
                : props.value === item.value
              return (
                <OptionRow
                  getOptionContent={props.getOptionContent}
                  focusOwner="list"
                  key={keyOf(item.value)}
                  item={item}
                  index={index}
                  count={options.length}
                  id={id}
                  measureRow={
                    (virtualized && props.getOptionContent) || position === 0
                      ? measureRow
                      : undefined
                  }
                  top={virtualized ? start : undefined}
                  selected={selected}
                  disabled={locked || selection.isDisabled(item)}
                  current={index === active}
                  query={stale ? '' : query}
                  renderLabel={hint.renderLabel}
                  onClick={() => choose(item)}
                />
              )
            })}
          </div>
          {tail}
        </div>
        {!options.length && status}
      </div>
      {!!options.length && status}
      {footer}
      {multiple && footer && (
        <input
          hidden
          tabIndex={-1}
          ref={validation}
          onInvalid={event => {
            event.preventDefault()
            setTouched(true)
            focusInvalid(event.currentTarget, ref.current)
          }}
        />
      )}
    </div>
  )
}

export { ListBoxSkeleton, type ListBoxSkeletonProps } from './ListBoxSkeleton'
