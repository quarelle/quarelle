import { ThemePortal } from '../../../../ui/theme/src/portalContainer'
/**
 * Редакторы вариантов (ADR 0175, ED8–ED10, ED25): в ячейке — текст значения, под ней поповер
 * с полем поиска: у одиночного выбора и `object` — список (Combobox Base UI), у `lookup.multiple` —
 * список с множественным выбором; внизу — «Очистить значение». Варианты — `options` колонки,
 * справочник — `loadOptions` с ожиданием, отказом и повтором; длинный список виртуализирован.
 * Модуль ленивый — грузится при первой правке варианта.
 */
import {
  type RefObject,
  useCallback,
  useId,
  useImperativeHandle,
  useRef,
} from 'react'

import { Combobox } from '@base-ui/react/combobox'

import type {
  ColumnOption,
  OptionValue,
} from '../../../../grid/engine/src/columns/columnOptions'
import { useLocalization } from '../../../../grid/engine/src/localization'
import { SearchMatch } from '../../../../ui/field/src/search/SearchMatch'
import { optionsLabels } from '../../../options/src/labels'
import { EmptyState, LoadErrorState } from '../../../../ui/stub/src'
import { rowHeight, rowGap } from '../../../../ui/list-box/src/geometry'
import {
  ListBoxView,
  ListBoxSkeleton,
} from '../../../../ui/list-box/src/ListBox'
import { SearchField } from '../../../../ui/field/src/search/SearchField'
import { PopupSearchResults } from '../../../../ui/popup/src/results/PopupSearchResults'
import {
  PopupItem,
  PopupItemMark,
} from '../../../../ui/popup/src/items/PopupItem'
import { PopupSurface } from '../../../../ui/popup/src/surface/PopupSurface'
import { useCloseOnGridScroll } from '../../../popup/src/useCloseOnGridScroll'
import { useScrollFade } from '../../../../ui/popup/src/scroll/useScrollFade'
import { useVirtualizer } from '../../../../runtime/virtualization/src/tanstack-virtual/react-virtual'
import {
  ClearValue,
  EditPopover,
  movedFocus,
  useFocusReturn,
} from './EditPopover'
import type { CellEditorProps } from './types'
import {
  useSingleLookupEditor,
  useMultipleLookupEditor,
  type EditorOptions,
} from './useLookupEditor'

import clsx from 'clsx'
import scrollStyles from '../../../../ui/popup/src/scroll/scrollFade.module.css'
import popupStyles from '../../../../ui/popup/src/surface/Popup.module.css'
import popoverStyles from './EditPopover.module.css'
import styles from './OptionEditors.module.css'
import { cellEditingLabels } from './labels'

const OVERSCAN = 8

type Virtualizer = ReturnType<typeof useVirtualizer<HTMLDivElement, Element>>

const VirtualOptions = ({
  virtualizerRef,
  query,
}: {
  query: string
  virtualizerRef: RefObject<Virtualizer | null>
}) => {
  const items = Combobox.useFilteredItems<ColumnOption>()
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => rowHeight,
    gap: rowGap,
    overscan: OVERSCAN,
  })
  useImperativeHandle(virtualizerRef, () => virtualizer)
  const measureOnMount = useCallback(
    (element: HTMLDivElement | null) => {
      scrollRef.current = element
      if (element) virtualizer.measure()
    },
    [virtualizer],
  )
  const onScrollRef = useScrollFade(measureOnMount)
  if (items.length === 0) return null
  const total = virtualizer.getTotalSize()
  return (
    <div
      role="presentation"
      ref={onScrollRef}
      className={clsx(scrollStyles.scrollFade, styles.scroller)}
      data-popup-scroller=""
    >
      <div
        role="presentation"
        className={styles.track}
        style={{ height: total }}
      >
        {virtualizer.getVirtualItems().map(row => {
          const item = items[row.index]!
          return (
            <PopupItem
              key={typeof item.value + ':' + String(item.value)}
              render={
                <Combobox.Item
                  index={row.index}
                  value={item}
                  disabled={item.disabled}
                />
              }
              className={styles.item}
              aria-setsize={items.length}
              aria-posinset={row.index + 1}
              data-value={String(item.value)}
              style={{
                height: row.size,
                transform: `translateY(${row.start}px)`,
              }}
              end={
                <PopupItemMark
                  render={<Combobox.ItemIndicator />}
                  status="checked"
                />
              }
            >
              <span className={styles.label}>
                <SearchMatch text={item.label} query={query} />
              </span>
            </PopupItem>
          )
        })}
      </div>
    </div>
  )
}

function optionPlaceholder(
  { status, error, retry, options }: EditorOptions,
  labels: ReturnType<typeof cellEditingLabels>,
) {
  if (status === 'error')
    return (
      <LoadErrorState
        size="compact"
        title={labels.editOptionsError}
        description={error}
        retryLabel={labels.editRetry}
        onRetry={retry}
        retryTestId="edit-options-retry"
      />
    )
  if (options.length) return null
  if (status === 'loading')
    return <ListBoxSkeleton label={labels.editLoadingOptions} />
  return (
    <EmptyState
      size="compact"
      title={labels.editNoOptions}
      data-testid="options-empty"
    />
  )
}

/**
 * `select` и `object`: в ячейке — текст значения, под ней поповер с полем поиска и списком;
 * выбор сохраняет, Escape, нажатие мимо и прокрутка таблицы отменяют (ED8, ED23, ED25).
 */
export const SelectEditor = (props: CellEditorProps) => {
  const { label, text } = props
  const editor = useSingleLookupEditor(props)
  const { query, setQuery, options, selected, cancel, leave, select, clear } =
    editor
  const labels = useLocalization()
  const anchor = useRef<HTMLSpanElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const virtualizerRef = useRef<Virtualizer | null>(null)
  const placeholder = optionPlaceholder(editor, cellEditingLabels(labels))
  useCloseOnGridScroll(true, cancel)
  useFocusReturn(anchor)

  return (
    <span ref={anchor} className={popoverStyles.anchor}>
      {text}
      <Combobox.Root
        open
        virtualized
        autoHighlight
        items={options}
        filteredItems={options}
        value={selected}
        inputValue={query}
        onInputValueChange={setQuery}
        itemToStringLabel={(item: ColumnOption) => item.label}
        isItemEqualToValue={(item: ColumnOption, other: ColumnOption) =>
          Object.is(item.value, other.value)
        }
        onValueChange={(next: ColumnOption | null) => {
          if (next) select(next.value)
        }}
        // Escape и уход отменяют; снятый в никуда фокус — нет, как у поповера правки.
        onOpenChange={(open, details) => {
          if (open) return
          if (details.reason === 'escape-key') cancel()
          else if (details.reason === 'outside-press' || movedFocus(details))
            leave()
        }}
        onItemHighlighted={(item, { reason, index }) => {
          const virtualizer = virtualizerRef.current
          if (!item || !virtualizer) return
          const last = index === virtualizer.options.count - 1
          if (
            reason === 'none' ||
            (reason === 'keyboard' && (index === 0 || last))
          )
            queueMicrotask(() =>
              virtualizer.scrollToIndex(index, {
                align: last ? 'start' : 'end',
              }),
            )
        }}
      >
        <ThemePortal primitive={Combobox.Portal}>
          <PopupSurface
            positioner={
              <Combobox.Positioner
                anchor={anchor}
                side="bottom"
                align="start"
              />
            }
            popup={
              <Combobox.Popup
                aria-label={label}
                initialFocus={input}
                finalFocus={false}
                data-testid="edit-options"
                // Клавиши поповера — его, а не навигации грида.
                onKeyDown={event => event.stopPropagation()}
              />
            }
            className={clsx(popupStyles.fieldStack, styles.popup)}
          >
            <SearchField
              gridField
              clear={
                query === ''
                  ? undefined
                  : {
                      label: optionsLabels(labels).clearSearch,
                      onClick: () => {
                        setQuery('')
                      },
                      'data-testid': 'edit-options-clear-search',
                    }
              }
              inputRef={input}
              render={<Combobox.Input />}
              aria-label={cellEditingLabels(labels).editSearchOptions}
              placeholder={cellEditingLabels(labels).editSearchOptions}
              data-testid="edit-select"
            />
            <PopupSearchResults>
              {placeholder}
              <Combobox.List>
                <VirtualOptions query={query} virtualizerRef={virtualizerRef} />
              </Combobox.List>
            </PopupSearchResults>
            <ClearValue onClear={clear} />
          </PopupSurface>
        </ThemePortal>
      </Combobox.Root>
    </span>
  )
}

/**
 * `lookup.multiple`: поповер с полем поиска и списком вариантов; Enter и уход сохраняют, Escape и
 * прокрутка таблицы отменяют (ED9, ED23).
 */
export const MultiSelectEditor = (props: CellEditorProps) => {
  const { label, text } = props
  const editor = useMultipleLookupEditor(props)
  const {
    query,
    setQuery,
    options,
    selected,
    status,
    changeSelection,
    confirm,
    leave,
    cancel,
    clear,
  } = editor
  const labels = useLocalization()
  const listId = useId()
  const placeholder = optionPlaceholder(editor, cellEditingLabels(labels))
  return (
    <EditPopover
      text={text}
      label={label}
      testId="edit-multiselect"
      initialFocus={popup => popup?.querySelector<HTMLElement>('input') ?? true}
      onCancel={cancel}
      onLeave={leave}
    >
      <div
        className={clsx(popupStyles.fieldStack, styles.multi)}
        onKeyDown={event => {
          if (event.key === 'Enter') confirm()
          if (event.key === 'Escape') cancel()
        }}
      >
        <SearchField
          gridField
          clear={{
            label: optionsLabels(labels).clearSearch,
            onClick: () => setQuery(''),
            'data-testid': 'edit-options-clear-search',
          }}
          type="text"
          value={query}
          placeholder={cellEditingLabels(labels).editSearchOptions}
          aria-label={cellEditingLabels(labels).editSearchOptions}
          aria-controls={options.length > 0 ? listId : undefined}
          onChange={event => setQuery(event.target.value)}
          data-testid="edit-options-search"
        />
        <PopupSearchResults>
          {placeholder ?? (
            <ListBoxView<OptionValue>
              multiple
              virtualized
              surface="editor"
              query={query}
              id={listId}
              options={options}
              value={selected}
              onValueChange={changeSelection}
              label={label}
              busy={status === 'loading'}
              testId="edit-options"
            />
          )}
        </PopupSearchResults>
        <ClearValue onClear={clear} />
      </div>
    </EditPopover>
  )
}
