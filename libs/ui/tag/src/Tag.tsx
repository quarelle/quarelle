import * as copy from '../../locale/src/messages'
import '../../theme/src/theme.css'
import { uiText, useUiLocale } from '../../locale/src/UiLocaleProvider'
import { useRef, useState, type RefObject } from 'react'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'
import { useRoleComponent } from '../../roles/src/useRoleComponent'
import { IconButtonContext } from '../../icon-button/src/IconButtonContext'
import { IconButton as BuiltinIconButton } from '../../icon-button/src'
import { isOverflowing, Tooltip } from '../../tooltip/src'
import { useUiIcons } from '../../icons/src/uiIcons'
import type { Key } from '../../selection-model/src'
import { useTagNavigation } from './useTagNavigation'
import { TagGroupMotion } from './TagGroupMotion'
import styles from './Tag.module.css'

export interface TagProps {
  /** Tag text. */
  children: string
  /**
   * Prefix of the accessible name and tooltip, followed by the tag label.
   *
   * @defaultValue Localized remove action
   */
  removeLabel?: string
  /** Shows a button and handles removal requests. */
  onRemove?: () => void
}
/** A short text label with an optional remove action. */
export function Tag(props: TagProps) {
  return <TagView {...props} />
}

const noClipping: ReadonlySet<Key> = new Set()

// Keep measurements by key so a removal cannot transfer focusability to its neighbour.
function useClippedLabels(
  source: string | readonly TagItem<Key>[],
  enabled: boolean,
  removable = false,
) {
  const ref = useRef<HTMLSpanElement>(null)
  const measured = useRef(noClipping)
  const [clipped, setClipped] = useState(noClipping)
  useIsomorphicLayoutEffect(() => {
    const root = ref.current
    if (!root || !enabled) return
    const tags =
      typeof source === 'string'
        ? [root]
        : Array.from(root.querySelectorAll<HTMLElement>(':scope > [data-tag]'))
    const labels = tags.flatMap((tag, index) => {
      if (removable && tag.hasAttribute('data-removable')) return []
      const label = tag.querySelector<HTMLElement>(':scope > [data-tag-label]')
      const key = typeof source === 'string' ? source : source[index]!.value
      return label ? [{ label, key }] : []
    })
    const measure = () => {
      const next = labels
        .filter(({ label }) => isOverflowing(label))
        .map(({ key }) => key)
      const prev = measured.current
      if (prev.size === next.length && next.every(key => prev.has(key))) return
      measured.current = new Set(next)
      setClipped(measured.current)
    }
    measure()
    if (!labels.length) return
    const observer = new ResizeObserver(measure)
    for (const { label } of labels) observer.observe(label)
    return () => observer.disconnect()
  }, [source, enabled, removable])
  return [ref, clipped, measured] as const
}

function TagView({
  groupLanguage,
  children,
  removeLabel,
  onRemove,
  locked,
  tabIndex,
  onFocus,
  clipped,
}: TagProps & {
  groupLanguage?: string
  locked?: boolean
  tabIndex?: number
  onFocus?: (event: React.FocusEvent<HTMLElement>) => void
  clipped?: boolean
}) {
  const [tag, standalone] = useClippedLabels(
    children,
    !onRemove && tabIndex === undefined,
  )
  const { lang, ru, messages } = useUiLocale(
    onRemove && removeLabel === undefined ? tag : undefined,
    groupLanguage,
  )
  const focusLabel = !onRemove && (clipped ?? standalone.has(children))
  const IconButton = useRoleComponent(IconButtonContext, BuiltinIconButton)
  const { clear: Clear } = useUiIcons()
  return (
    <span
      ref={tag}
      lang={onRemove && removeLabel === undefined ? lang : undefined}
      data-qrl-ui=""
      className={styles.tag}
      data-tag=""
      data-removable={onRemove ? true : undefined}
    >
      <Tooltip
        title={children}
        overflowOnly
        disabled={!onRemove && !focusLabel}
      >
        <span
          data-tag-label=""
          className={styles.text}
          tabIndex={focusLabel ? (tabIndex ?? 0) : undefined}
          onFocus={focusLabel ? onFocus : undefined}
        >
          {children}
        </span>
      </Tooltip>
      {onRemove && (
        // eslint-disable-next-line react-hooks/static-components -- Resolve the shared action from the active provider.
        <IconButton
          type="button"
          label={
            removeLabel !== undefined
              ? removeLabel + ' ' + children
              : (messages.remove?.({ label: children }) ??
                uiText(copy.remove, ru, { label: children }))
          }
          size="xs"
          shape="circle"
          tabIndex={tabIndex}
          onFocus={onFocus}
          disabled={locked}
          focusableWhenDisabled
          onClick={locked ? undefined : onRemove}
          onKeyDown={e => {
            if (e.key === 'Enter' && e.repeat) e.preventDefault()
            if (e.key === 'Delete' || e.key === 'Backspace') {
              e.preventDefault()
              if (!locked && !e.repeat) onRemove()
            }
          }}
        >
          <Clear />
        </IconButton>
      )}
    </span>
  )
}
/** One uniquely keyed label in a tag group. */
export interface TagItem<K extends Key = string> {
  /** Unique key. Strings, numbers and booleans are distinct. */
  value: K
  /** Tag text. */
  label: string
  /**
   * Set to false to keep a tag fixed even with onRemove.
   *
   * @defaultValue `true`
   */
  removable?: boolean
}

export interface TagGroupProps<K extends Key = string> {
  /** Tags in display order. */
  items: readonly TagItem<K>[]
  /** Accessible group name. */
  label: string
  /** Receives the key to remove. Without this handler all tags are static. */
  onRemove?: (key: K) => void
  /**
   * Prefix of the accessible name and tooltip, followed by the tag label.
   *
   * @defaultValue Localized remove action
   */
  removeLabel?: string
}
/** A wrapping set with one tab stop for remove buttons and clipped static labels. */
export function TagGroup<K extends Key>(props: TagGroupProps<K>) {
  return <TagGroupView {...props} />
}

export function InlineTagGroup<K extends Key>(
  props: TagGroupProps<K> & {
    language: string
    locked?: boolean
    editing: boolean
    input: RefObject<HTMLInputElement | null>
  },
) {
  return <TagGroupView {...props} />
}

function TagGroupView<K extends Key>({
  editing,
  language,
  items,
  label,
  onRemove,
  removeLabel,
  input,
  locked,
}: TagGroupProps<K> & {
  language?: string
  locked?: boolean
  editing?: boolean
  input?: RefObject<HTMLInputElement | null>
}) {
  const [group, clipped, measured] = useClippedLabels(items, true, !!onRemove)
  const { lang } = useUiLocale(
    onRemove && removeLabel === undefined ? group : undefined,
    language,
  )
  const navigation = useTagNavigation({
    group,
    items,
    removable: !!onRemove,
    clipped,
    measured,
    input,
    editing,
  })
  return (
    <span
      data-qrl-ui=""
      className={input ? styles.inline : styles.group}
      data-hover-on-move={input ? '' : undefined}
      ref={group}
      role={items.length || !input ? 'group' : undefined}
      aria-label={items.length || !input ? label : undefined}
      tabIndex={input ? undefined : -1}
      onBlur={navigation.onBlur}
      onKeyDown={navigation.onKeyDown}
    >
      {items.map(({ label: name, value, removable }) => (
        <TagView
          groupLanguage={lang}
          clipped={clipped.has(value)}
          key={typeof value + ':' + String(value)}
          locked={locked}
          removeLabel={removeLabel}
          tabIndex={value === navigation.current ? 0 : -1}
          onFocus={event => navigation.onFocus(value, event.currentTarget)}
          onRemove={
            onRemove && removable !== false ? () => onRemove(value) : undefined
          }
        >
          {name}
        </TagView>
      ))}
      <TagGroupMotion items={items} editing={editing} />
    </span>
  )
}
