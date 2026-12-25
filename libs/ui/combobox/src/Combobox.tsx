import * as copy from '../../locale/src/messages'
import '../../theme/src/theme.css'
import type {
  OptionPresentation,
  ValuePresentation,
} from '../../selection/src/optionContent'
import { useCollectionPresentation } from '../../selection/src/useCollectionPresentation'
import { focusInvalid } from '../../form/src/validation'
import { useFieldMessage } from '../../field/src/layout/useFieldMessage'
import { uiText, useUiLocale } from '../../locale/src/UiLocaleProvider'
import { Popover } from '@base-ui/react/popover'
import { useId, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Field } from '../../field/src/control/Field'
import { useClearFocus } from '../../field/src/editing/useClearFocus'
import { useClippedValue } from '../../field/src/editing/useClippedValue'
import { Tooltip } from '../../tooltip/src'
import { InlineTagGroup } from '../../tag/src/Tag'
import { focusLastTag } from '../../tag/src/useTagNavigation'
import { useSelectionSummary } from '../../selection/src/useSelectionSummary'
import clsx from 'clsx'
import scrollStyles from '../../popup/src/scroll/scrollFade.module.css'
import hidden from '../../styles/src/visuallyHidden.module.css'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'
import { useRoleComponent } from '../../roles/src/useRoleComponent'
import { IconButtonContext } from '../../icon-button/src/IconButtonContext'
import { IconButton as BuiltinIconButton } from '../../icon-button/src'
import { useUiIcons } from '../../icons/src/uiIcons'
import {
  useListBoxRows,
  keyOf,
  type ListBoxOption,
} from '../../list-box/src/useListBoxRows'
import { OptionRow } from '../../list-box/src/OptionRow'
import { PopupSurface } from '../../popup/src/surface/PopupSurface'
import {
  useListPlacement,
  useResultHeight,
} from '../../selection/src/useListPopup'
import { searchSkeleton } from '../../list-box/src/ListBoxSkeleton'
import { CollectionStatus } from '../../list-box/src/CollectionStatus'
import {
  collectionState,
  type CollectionProps,
  type SearchProps,
} from '../../selection/src/collection'
import { usePendingSpinner } from '../../button-states/src/useButtonStates'
import { ThemePortal } from '../../theme/src/portalContainer'
import {
  selectionModel,
  type Key,
  type SelectionProps,
} from '../../selection-model/src'
import { useSelectionFeedback } from '../../selection/src/SelectionFeedback'
import layout from '../../field/src/layout/FieldLayout.module.css'
import rowsCss from '../../list-box/src/ListBox.module.css'
import styles from './Combobox.module.css'
/** An option can become fixed once it is selected in multiple mode. */
export type ComboboxOption<K extends Key = string, T = unknown> = ListBoxOption<
  K,
  T
> & {
  /**
   * In multiple mode, false prevents removing a selected item.
   *
   * @defaultValue `true`
   */
  removable?: boolean
}
/** Selection is controlled by the caller. The search query belongs to the field.
 * With multiple, value and onValueChange use arrays and minSelected and
 * maxSelected bound the count. Use onQueryChange and resultsQuery for
 * server search, selectedOptions for off-page labels and pending while saving.
 * Use getOptionContent for non-interactive start, description and end content.
 * In single mode, getValueContent decorates only the selected label.
 */
export type ComboboxProps<
  K extends Key = string,
  O extends ComboboxOption<K> = ComboboxOption<K>,
> = OptionPresentation<O> &
  ValuePresentation<O> &
  SelectionProps<K, null> &
  CollectionProps &
  SearchProps<O & ComboboxOption<K>> & {
    /** Visible label and accessible name. */
    label: string
    /** Options in display order. */
    options: readonly (O & ComboboxOption<K>)[]
    /**
     * Render a window of rows with overscan.
     *
     * @defaultValue `false`
     */
    virtualized?: boolean
    /**
     * Language for search, prompts and selection limits.
     *
     * @defaultValue Provider, HTML lang, then en
     */
    lang?: string
  }

function fixed(item: ComboboxOption<Key> | undefined) {
  return item?.disabled || item?.removable === false
}
/** Search the options by typing directly into the field. */
export function Combobox<
  K extends Key = string,
  O extends ComboboxOption<K> = ComboboxOption<K>,
>(props: ComboboxProps<K, O>) {
  const { label, options, virtualized } = props
  const IconButton = useRoleComponent(IconButtonContext, BuiltinIconButton)
  const [touched, setTouched] = useState(false)
  const validation = useRef<HTMLInputElement>(null)
  const anchor = useRef<HTMLDivElement>(null)
  const { lang, ru, messages } = useUiLocale(anchor, props.lang)
  const input = useRef<HTMLInputElement>(null)
  const [popup, setPopup] = useState<HTMLDivElement | null>(null)
  const control = useRef<HTMLDivElement>(null)
  const spinner = usePendingSpinner(control, !!props.pending)
  const id = useId()
  const { clear: Clear } = useUiIcons()
  const [editing, setEditing] = useState(false)
  const byKey = useMemo(
    () =>
      new Map(
        [...(props.selectedOptions ?? []), ...options].map(item => [
          item.value,
          item,
        ]),
      ),
    [options, props.selectedOptions],
  )
  const tags = useMemo(
    () =>
      props.multiple
        ? [...new Set(props.value)].map(value => {
            const item = byKey.get(value)
            return {
              value,
              label: item?.label ?? String(value),
              removable: !fixed(item),
            }
          })
        : [],
    [props.multiple, props.value, byKey],
  )
  const names = useMemo(() => tags.map(t => t.label), [tags])
  const {
    summary,
    all,
    hint: selectionHint,
  } = useSelectionSummary(names, true, ru)
  const expanded = editing && props.multiple && tags.length > 0
  useIsomorphicLayoutEffect(() => {
    const node = input.current
    if (expanded && node && node === document.activeElement)
      node.parentElement!.scrollTop = node.parentElement!.scrollHeight
  }, [expanded, tags])
  const [open, setOpen] = useState(false)
  const placement = useListPlacement(open)
  const [popupWidth, setPopupWidth] = useState<number>()
  // During a parent popover's scale transition --anchor-width changes inside
  // Base UI's ResizeObserver. Follow layout width, not the animated rectangle.
  useIsomorphicLayoutEffect(() => {
    const node = anchor.current
    if (!node || !popup || !open) return
    const resize = () => {
      setPopupWidth(node.offsetWidth)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(node, { box: 'border-box' })
    return () => observer.disconnect()
  }, [open, popup])
  const [draft, setDraft] = useState<string | null>(null)
  const selected = props.multiple ? null : props.value
  const caption =
    selected === null ? '' : (byKey.get(selected)?.label ?? String(selected))
  const text = draft ?? caption
  const selectedOption = selected === null ? undefined : byKey.get(selected)
  const valueStart =
    selectedOption && props.getValueContent?.({ option: selectedOption })?.start
  const clipped = useClippedValue(input, text)
  const title = props.multiple ? selectionHint : clipped ? caption : undefined
  const query = draft ?? ''
  const { loading, locked, stale } = collectionState(
    props,
    query,
    props.pending,
  )
  function changeDraft(next: string | null) {
    setDraft(next)
    if ((next ?? '') !== query) props.onQueryChange?.(next ?? '')
  }
  const limits = props.multiple ? props : {}
  const selection = selectionModel<K>(props.multiple ? props.value : [], limits)
  const {
    counter,
    description,
    invalid,
    issue,
    message,
    feedbackText,
    feedback,
  } = useSelectionFeedback({ ...limits, lang }, selection, touched)
  const feedbackBox = useFieldMessage(feedbackText)
  useIsomorphicLayoutEffect(() => {
    validation.current?.setCustomValidity(issue ? message : '')
  }, [issue, message])
  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (props.resultsQuery !== undefined) return options
    return term
      ? options.filter(o => o.label.toLowerCase().includes(term))
      : options
  }, [options, query, props.resultsQuery])
  const presentation = useCollectionPresentation(
    props,
    query,
    !visible.length,
    open,
  )
  useResultHeight(
    popup,
    open,
    visible.length,
    props.loadingState,
    presentation.skeleton,
  )
  function isDisabled(item: ComboboxOption<K>) {
    return (
      selection.isDisabled(item) ||
      (!!props.multiple &&
        item.removable === false &&
        selection.has(item.value))
    )
  }
  const {
    rows,
    height,
    tail,
    scroller,
    active,
    setCurrent,
    navigate,
    hint,
    measureRow,
  } = useListBoxRows(
    {
      query,
      onLoadMore: open ? props.onLoadMore : undefined,
      loadingState: props.loadingState,
      resultsQuery: props.resultsQuery,
      options: open ? visible : [],
      virtualized: open && virtualized,
      customRows: !!props.getOptionContent,
    },
    selected,
    isDisabled,
  )
  function close(next: Key | null = selected) {
    hint.dismiss()
    setOpen(false)
    changeDraft(null)
    setCurrent(current =>
      current === undefined && next === null ? undefined : next,
    )
  }
  function leave() {
    setTouched(true)
    setEditing(false)
    if (
      !props.pending &&
      !props.multiple &&
      draft === '' &&
      selected !== null
    ) {
      props.onValueChange(null)
      close(null)
    } else close()
  }
  function choose(index: number) {
    const item = visible[index]
    if (locked || !item || isDisabled(item)) return
    if (props.multiple) {
      const next = selection.toggle(item.value)
      if (next) props.onValueChange(next)
      changeDraft(null)
      setCurrent(item.value)
    } else {
      if (item.value !== selected) props.onValueChange(item.value)
      close(item.value)
    }
  }
  const clearLabel = props.multiple
    ? (messages.clearSearch ?? uiText(copy.clearSearch, ru))
    : (messages.clearSelection ?? uiText(copy.clearSelection, ru))
  // Firefox computes the next Tab stop before a batched update removes portal guards.
  // Leave the actual focus move and the draft commit to native Tab and blur.
  const closeBeforeTab = () => flushSync(() => setOpen(false))
  const canClear = !!text && (props.multiple || !props.pending)
  const clearFocus = useClearFocus(!!props.pending && !props.multiple, () =>
    input.current?.focus({ preventScroll: true }),
  )
  return (
    <Popover.Root open={open}>
      <div
        ref={anchor}
        lang={lang}
        data-qrl-ui=""
        className={styles.anchor}
        onBlur={event => {
          if (
            !event.currentTarget.contains(event.relatedTarget) &&
            !popup?.contains(event.relatedTarget)
          )
            leave()
        }}
      >
        <div className={layout.header}>
          <label htmlFor={id}>{label}</label>
          {counter}
        </div>
        <Tooltip
          title={title}
          interactive
          longPress={!!props.multiple}
          disabled={open || editing}
        >
          <div
            ref={control}
            className={styles.control}
            data-multiple={props.multiple || undefined}
            data-expanded={expanded || undefined}
            onFocus={() => setEditing(true)}
          >
            {props.multiple && (
              <>
                <span className={hidden['visually-hidden']} id={id + '-values'}>
                  {all}
                </span>
                <div
                  className={styles.summary}
                  hidden={editing || !tags.length}
                >
                  {summary}
                </div>
              </>
            )}
            <Field
              start={
                props.multiple ? (
                  <InlineTagGroup
                    editing={editing}
                    language={lang}
                    input={input}
                    locked={props.pending}
                    label={label}
                    items={editing ? tags : []}
                    onRemove={key =>
                      props.onValueChange(props.value.filter(k => k !== key))
                    }
                  />
                ) : valueStart == null ||
                  typeof valueStart === 'boolean' ? undefined : (
                  <span
                    className={styles.valueStart}
                    aria-hidden="true"
                    data-draft={draft !== null || undefined}
                  >
                    {valueStart}
                  </span>
                )
              }
              onFocus={e => {
                if (props.multiple && !editing) setOpen(true)
                if (expanded)
                  e.currentTarget.parentElement!.scrollTop =
                    e.currentTarget.parentElement!.scrollHeight
              }}
              ref={input}
              onBlur={hint.dismiss}
              onKeyDownCapture={hint.onKeyDownCapture}
              id={id}
              invalid={invalid}
              aria-required={selection.min > 0 || undefined}
              role="combobox"
              aria-busy={props.pending || loading || undefined}
              autoComplete="off"
              aria-autocomplete="list"
              aria-expanded={open}
              aria-controls={open ? id + '-list' : undefined}
              aria-activedescendant={
                open && !stale && active >= 0 ? id + '-' + active : undefined
              }
              aria-describedby={
                [
                  description,
                  props.multiple && tags.length ? id + '-values' : undefined,
                ]
                  .filter(Boolean)
                  .join(' ') || undefined
              }
              value={text}
              placeholder={
                tags.length
                  ? editing
                    ? (messages.search ?? uiText(copy.search, ru))
                    : ''
                  : (messages.searchByName ?? uiText(copy.searchByName, ru))
              }
              onClick={() => setOpen(true)}
              onChange={e => {
                hint.dismiss()
                changeDraft(e.target.value)
                if (!e.target.value) setCurrent(undefined)
                else if (props.resultsQuery === undefined) setCurrent(null)
                else
                  setCurrent(current =>
                    current === undefined ? null : current,
                  )
                setOpen(true)
              }}
              onKeyDown={e => {
                if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229)
                  return
                // Focus may have returned from the last tag while Enter is still down.
                if (props.multiple && e.key === 'Enter' && e.repeat) {
                  e.preventDefault()
                  return
                }
                if (open && e.key === 'Tab' && !e.shiftKey) {
                  const action = popup?.querySelector<HTMLButtonElement>(
                    'button:not(:disabled)',
                  )
                  if (action) {
                    e.preventDefault()
                    action.focus()
                    return
                  }
                  if (!canClear) closeBeforeTab()
                }
                if (
                  expanded &&
                  !text &&
                  (e.key === 'Backspace' || e.key === 'ArrowLeft')
                ) {
                  e.preventDefault()
                  if (!e.repeat) focusLastTag(anchor.current, e.key)
                  return
                }
                if (e.key === 'Escape' && open) {
                  e.preventDefault()
                  e.stopPropagation()
                  close()
                }
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                  e.preventDefault()
                  if (open && !stale) navigate(e)
                  else {
                    if (!stale) hint.keyboard()
                    setOpen(true)
                  }
                }
                if (e.key === 'Enter' && open) {
                  e.preventDefault()
                  choose(active)
                }
              }}
              end={
                <>
                  {canClear && (
                    // eslint-disable-next-line react-hooks/static-components -- Resolve the shared clear action from the provider.
                    <IconButton
                      type="button"
                      label={clearLabel}
                      {...clearFocus}
                      onKeyDown={event => {
                        if (event.key === 'Tab' && !event.shiftKey)
                          closeBeforeTab()
                      }}
                      size="compact"
                      shape="square"
                      onMouseDown={e => e.preventDefault()}
                      onClick={() => {
                        if (
                          !props.pending &&
                          !props.multiple &&
                          selected !== null
                        )
                          props.onValueChange(null)
                        changeDraft(null)
                        setCurrent(undefined)
                        input.current?.focus()
                        setOpen(true)
                      }}
                    >
                      <Clear />
                    </IconButton>
                  )}
                  {spinner && <span className={styles.saving}>{spinner}</span>}
                </>
              }
            />
          </div>
        </Tooltip>
        <div {...feedbackBox}>{feedback}</div>
        {(counter || feedback) && (
          <input
            hidden
            tabIndex={-1}
            ref={validation}
            onInvalid={event => {
              event.preventDefault()
              setTouched(true)
              focusInvalid(event.currentTarget, input.current)
            }}
          />
        )}
      </div>
      <ThemePortal primitive={Popover.Portal}>
        <PopupSurface
          open={open}
          positioner={
            <Popover.Positioner {...placement} anchor={anchor} align="start" />
          }
          popup={
            <Popover.Popup
              ref={setPopup}
              style={{ width: popupWidth }}
              lang={lang}
              role="presentation"
              onBlur={event => {
                if (
                  !anchor.current?.contains(event.relatedTarget) &&
                  !event.currentTarget.contains(event.relatedTarget)
                )
                  leave()
              }}
              onKeyDown={event => {
                if (
                  event.key === 'Escape' ||
                  (event.shiftKey && event.key === 'Tab')
                ) {
                  event.preventDefault()
                  input.current?.focus()
                  if (event.key === 'Escape') close()
                }
              }}
              initialFocus={false}
              finalFocus={false}
              onMouseDown={e => e.preventDefault()}
            />
          }
          className={styles.popup}
        >
          <div
            ref={scroller}
            role="listbox"
            aria-busy={loading || props.pending || undefined}
            id={id + '-list'}
            aria-label={label}
            aria-multiselectable={props.multiple || undefined}
            className={clsx(scrollStyles.scrollFade, rowsCss.window)}
          >
            <div
              ref={visible.length ? presentation.result : undefined}
              className={rowsCss.rows}
              style={{ height }}
            >
              {presentation.skeleton && !!visible.length && searchSkeleton()}
              {open &&
                rows.map(({ index, start }, position) => {
                  const item = visible[index]!
                  const checked = props.multiple
                    ? selection.has(item.value)
                    : selected === item.value
                  return (
                    <OptionRow
                      getOptionContent={props.getOptionContent}
                      focusOwner="input"
                      key={keyOf(item.value)}
                      item={item}
                      index={index}
                      count={visible.length}
                      id={id}
                      measureRow={
                        (virtualized && props.getOptionContent) ||
                        position === 0
                          ? measureRow
                          : undefined
                      }
                      top={virtualized ? start : undefined}
                      selected={checked}
                      disabled={locked || isDisabled(item)}
                      current={index === active}
                      query={stale ? '' : query}
                      renderLabel={hint.renderLabel}
                      onPointerMove={event => {
                        if (
                          event.pointerType !== 'touch' &&
                          !isDisabled(item) &&
                          !locked &&
                          index !== active
                        )
                          setCurrent(item.value)
                      }}
                      onClick={() => choose(index)}
                    />
                  )
                })}
            </div>
            {tail}
          </div>
          <CollectionStatus
            presentation={presentation}
            popup
            source={props}
            query={query}
            lang={lang}
            empty={!visible.length}
            returnFocus={() => input.current?.focus({ preventScroll: true })}
          />
        </PopupSurface>
      </ThemePortal>
    </Popover.Root>
  )
}
