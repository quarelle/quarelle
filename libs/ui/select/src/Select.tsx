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
import { useId, useMemo, useRef, useState } from 'react'
import { Popover } from '@base-ui/react/popover'
import { useSelectionSummary } from '../../selection/src/useSelectionSummary'
import { CollectionStatus } from '../../list-box/src/CollectionStatus'
import {
  type CollectionProps,
  type SearchProps,
} from '../../selection/src/collection'
import { SearchField } from '../../field/src/search/SearchField'
import { ListBoxView, type ListBoxOption } from '../../list-box/src/ListBox'
import { PopupSurface } from '../../popup/src/surface/PopupSurface'
import { useListPlacement } from '../../selection/src/useListPopup'
import { PopupSearchResults } from '../../popup/src/results/PopupSearchResults'
import { useTriggerWidth } from '../../popup/src/surface/useTriggerWidth'
import { SelectTrigger } from '../../select-trigger/src/SelectTrigger'
import { ThemePortal } from '../../theme/src/portalContainer'
import { Tooltip } from '../../tooltip/src'
import {
  selectionModel,
  type Key,
  type SelectionProps,
} from '../../selection-model/src'
import { useSelectionFeedback } from '../../selection/src/SelectionFeedback'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'
import clsx from 'clsx'
import popupStyles from '../../popup/src/surface/Popup.module.css'
import layout from '../../field/src/layout/FieldLayout.module.css'
import styles from './Select.module.css'
/** A keyed option with an optional non-interactive detail. */
export type SelectOption<K extends Key = string, T = unknown> = ListBoxOption<
  K,
  T
>
/** Controlled single or multiple selection from a popup.
 * With multiple, value and onValueChange use arrays and minSelected and
 * maxSelected bound the count. Use onQueryChange and resultsQuery for
 * server search, selectedOptions for off-page labels and pending while saving.
 * Use getOptionContent for non-interactive start, description and end content.
 * In single mode, getValueContent decorates only the selected label.
 */
export type SelectProps<
  K extends Key = string,
  O extends SelectOption<K> = SelectOption<K>,
> = OptionPresentation<O> &
  ValuePresentation<O> &
  SelectionProps<K> &
  CollectionProps &
  SearchProps<O & SelectOption<K>> & {
    /** Visible label and accessible name. */
    label: string
    /** Options in display order. */
    options: readonly (O & SelectOption<K>)[]
    /**
     * Search labels in the popup.
     *
     * @defaultValue `false`
     */
    searchable?: boolean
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
/** Choose one or more options. Changes apply immediately. */
export function Select<
  K extends Key = string,
  O extends SelectOption<K> = SelectOption<K>,
>(props: SelectProps<K, O>) {
  const { options, label, searchable, virtualized } = props
  const [query, setQuery] = useState('')
  function changeQuery(next: string) {
    if (next === query) return
    setQuery(next)
    props.onQueryChange?.(next)
  }
  const [open, setOpen] = useState(false)
  const placement = useListPlacement(open)
  const [touched, setTouched] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const { lang, ru, messages } = useUiLocale(root, props.lang)
  const popup = useRef<HTMLDivElement>(null)
  const validation = useRef<HTMLInputElement>(null)
  const listId = useId()
  const {
    setTrigger,
    onOpenChange: measureTrigger,
    popupStyle,
  } = useTriggerWidth()
  const limits = props.multiple ? props : {}
  const model = selectionModel<K>(props.multiple ? props.value : [], limits)
  const {
    description,
    issue,
    message,
    feedbackText,
    invalid,
    feedback,
    counter,
  } = useSelectionFeedback({ ...limits, lang }, model, touched)
  const feedbackBox = useFieldMessage(feedbackText)
  useIsomorphicLayoutEffect(() => {
    validation.current?.setCustomValidity(issue ? message : '')
  }, [issue, message])
  const byKey = useMemo(
    () =>
      new Map(
        [...(props.selectedOptions ?? []), ...options].map(o => [o.value, o]),
      ),
    [options, props.selectedOptions],
  )
  const labels = useMemo(() => {
    const keys = props.multiple
      ? [...new Set(props.value)]
      : props.value === null
        ? []
        : [props.value]
    return keys.map(key => byKey.get(key)?.label ?? String(key))
  }, [byKey, props.value, props.multiple])
  const { summary, hint, accessibleValue } = useSelectionSummary(
    labels,
    !!props.multiple,
    ru,
  )
  const needle = query.trim().toLowerCase()
  const visible = useMemo(
    () =>
      props.resultsQuery === undefined && needle
        ? options.filter(o => o.label.toLowerCase().includes(needle))
        : options,
    [options, needle, props.resultsQuery],
  )
  const presentation = useCollectionPresentation(
    props,
    query,
    !visible.length,
    open,
  )
  const selectedOption =
    !props.multiple && props.value !== null ? byKey.get(props.value) : undefined
  const decoration =
    selectedOption && props.getValueContent?.({ option: selectedOption })?.start
  const decorated = decoration != null && typeof decoration !== 'boolean'
  const common = {
    getOptionContent: props.getOptionContent,
    presentation,
    id: listId,
    options: visible,
    label,
    lang,
    query,
    saving: props.pending,
    selection: model,
    onLoadMore: open ? props.onLoadMore : undefined,
    loadingState: props.loadingState,
    resultsQuery: props.resultsQuery,
    virtualized,
    surface: 'select' as const,
  }
  const searchLabel = messages.search ?? uiText(copy.search, ru)
  function changeOpen(next: boolean) {
    measureTrigger(next)
    setOpen(next)
    if (!next) changeQuery('')
  }
  const list = () => popup.current?.querySelector<HTMLElement>('[role=listbox]')
  useIsomorphicLayoutEffect(() => {
    const node = popup.current
    if (
      !open ||
      searchable ||
      !node ||
      node.ownerDocument.activeElement !== node
    )
      return
    // Keep focus inside a searchless popup while retry replaces its only button.
    node
      .querySelector<HTMLElement>('[role=listbox], button:enabled')
      ?.focus({ preventScroll: true })
  }, [open, searchable, visible.length, props.loadingState])
  return (
    <div
      ref={root}
      data-qrl-ui=""
      lang={lang}
      className={styles.control}
      onBlur={event => {
        const next = event.relatedTarget
        if (root.current?.contains(next) || popup.current?.contains(next))
          return
        // WebKit blurs the portal input with no relatedTarget before restoring
        // focus on Escape. Popover reports actual exits through onOpenChange.
        if (!open && event.currentTarget.contains(event.target))
          setTouched(true)
      }}
    >
      <div className={layout.header}>
        <span id={listId + '-label'}>{label}</span>
        {counter}
      </div>
      <Popover.Root
        open={open}
        onOpenChange={(next, details) => {
          if (
            !next &&
            (details.reason === 'outside-press' ||
              details.reason === 'focus-out')
          )
            setTouched(true)
          changeOpen(next)
        }}
      >
        <Tooltip title={hint} interactive longPress disabled={open}>
          <Popover.Trigger
            ref={setTrigger}
            render={
              <SelectTrigger
                aria-busy={props.pending || undefined}
                className={styles.trigger}
              />
            }
            aria-label={
              decorated
                ? undefined
                : [label, accessibleValue].filter(Boolean).join(', ')
            }
            aria-labelledby={
              decorated ? listId + '-label ' + listId + '-value' : undefined
            }
            aria-invalid={invalid || undefined}
            aria-describedby={description}
            onKeyDown={event => {
              if (!open && event.key === 'ArrowDown') {
                event.preventDefault()
                changeOpen(true)
              }
            }}
          >
            {!decorated ? (
              summary
            ) : (
              <span className={styles.decorated} id={listId + '-value'}>
                <span>{decoration}</span> {summary}
              </span>
            )}
          </Popover.Trigger>
        </Tooltip>
        <ThemePortal primitive={Popover.Portal}>
          <PopupSurface
            open={open}
            positioner={<Popover.Positioner {...placement} align="start" />}
            popup={
              <Popover.Popup
                ref={popup}
                lang={lang}
                style={popupStyle}
                aria-label={label}
                initialFocus={() =>
                  popup.current?.querySelector('input') ?? list() ?? true
                }
              />
            }
            className={clsx(popupStyles.fieldStack, styles.popup)}
          >
            {searchable && (
              <SearchField
                type="search"
                aria-label={searchLabel}
                placeholder={searchLabel}
                aria-controls={visible.length ? listId : undefined}
                value={query}
                onChange={event => changeQuery(event.target.value)}
                onKeyDown={event => {
                  if (event.key === 'ArrowDown' && list()) {
                    event.preventDefault()
                    list()?.focus()
                  }
                }}
                clear={{
                  label: messages.clearSearch ?? uiText(copy.clearSearch, ru),
                  onClick: () => changeQuery(''),
                }}
              />
            )}
            <PopupSearchResults filtering={!!needle}>
              {visible.length > 0 &&
                (props.multiple ? (
                  <ListBoxView<K, O>
                    {...common}
                    multiple
                    value={props.value}
                    onValueChange={props.onValueChange}
                  />
                ) : (
                  <ListBoxView<K, O>
                    {...common}
                    value={props.value}
                    onValueChange={props.onValueChange}
                    onChoose={() => changeOpen(false)}
                  />
                ))}
              <CollectionStatus
                presentation={presentation}
                popup
                source={props}
                query={query}
                lang={lang}
                empty={!visible.length}
                returnFocus={() =>
                  (
                    popup.current?.querySelector('input') ??
                    list() ??
                    popup.current
                  )?.focus({ preventScroll: true })
                }
              />
            </PopupSearchResults>
          </PopupSurface>
        </ThemePortal>
      </Popover.Root>
      <div {...feedbackBox}>{feedback}</div>
      {(feedback || counter) && (
        <input
          hidden
          tabIndex={-1}
          ref={validation}
          onInvalid={event => {
            event.preventDefault()
            setTouched(true)
            focusInvalid(
              event.currentTarget,
              root.current?.querySelector('button'),
            )
          }}
        />
      )}
    </div>
  )
}
