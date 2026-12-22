import type { PointerEventHandler, ReactNode, Ref } from 'react'
import { hasContent } from '../../composition/src/composition'
import { SearchMatch } from '../../field/src/search/SearchMatch'
import { PopupItem, PopupItemMark } from '../../popup/src/items/PopupItem'
import type { Key } from '../../selection-model/src'
import type { ListBoxOption } from './useListBoxRows'
import styles from './ListBox.module.css'

import type { OptionPresentation } from '../../selection/src/optionContent'
interface OptionRowProps<
  O extends ListBoxOption<Key>,
> extends OptionPresentation<O> {
  item: O
  index: number
  count: number
  id: string
  measureRow?: Ref<HTMLElement>
  top?: number
  selected: boolean
  disabled: boolean
  current: boolean
  focusOwner: 'list' | 'input'
  query: string
  renderLabel: (index: number, children: ReactNode) => ReactNode
  onClick: () => void
  onPointerMove?: PointerEventHandler<HTMLElement>
}

export function OptionRow<O extends ListBoxOption<Key>>({
  getOptionContent,
  item,
  index,
  count,
  id,
  measureRow,
  top,
  selected,
  disabled,
  current,
  focusOwner,
  query,
  renderLabel,
  onClick,
  onPointerMove,
}: OptionRowProps<O>) {
  const content = getOptionContent?.({ option: item, selected, disabled })
  const end = content?.end
  const description = content?.description
  const label = renderLabel(
    index,
    <SearchMatch text={item.label} query={query} />,
  )
  const list = focusOwner === 'list'
  return (
    <PopupItem
      ref={measureRow}
      id={id + '-' + index}
      role="option"
      data-index={index}
      data-description={description ? '' : undefined}
      aria-describedby={description ? id + '-description-' + index : undefined}
      data-option-index={list ? index : undefined}
      data-value={list ? String(item.value) : undefined}
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      aria-posinset={index + 1}
      aria-setsize={count}
      data-current={(list && current) || undefined}
      data-highlighted={(!list && current) || undefined}
      className={styles.option}
      style={
        top === undefined
          ? undefined
          : { position: 'absolute', top, width: '100%' }
      }
      onPointerMove={onPointerMove}
      onClick={onClick}
    >
      {hasContent(content?.start) && (
        <span className={styles.start}>{content?.start}</span>
      )}
      {description ? (
        <span className={styles.copy}>
          {label}
          <span
            id={id + '-description-' + index}
            className={styles.description}
            aria-hidden="true"
          >
            {description}
          </span>
        </span>
      ) : (
        label
      )}
      {hasContent(end) && (
        <span className={styles.end} data-listbox-end={list ? '' : undefined}>
          {end}
        </span>
      )}
      {selected && <PopupItemMark status="checked" />}
    </PopupItem>
  )
}
