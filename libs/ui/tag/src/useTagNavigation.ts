import { useRef, useState, type RefObject, type KeyboardEvent } from 'react'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'
import type { Key } from '../../selection-model/src'

type TargetItem = { value: Key; removable?: boolean }

const fixedTarget = '[data-tag] > [data-tag-label][tabindex]'
const removeTarget = '[data-tag] button'
const tagTargets = `${removeTarget}, ${fixedTarget}`

/** Enter from an empty search. Backspace only targets removable tags. */
export function focusLastTag(
  root: HTMLElement | null,
  key: 'ArrowLeft' | 'Backspace',
) {
  const targets = root?.querySelectorAll<HTMLElement>(
    key === 'Backspace' ? removeTarget : tagTargets,
  )
  if (targets?.length) targets[targets.length - 1]!.focus()
}

// Search the previous order first. Inserting a tag must not change the successor.
function successor(
  items: readonly TargetItem[],
  key: Key,
  targets: Map<Key, HTMLElement>,
) {
  const index = items.findIndex(item => item.value === key)
  for (let i = index + 1; i < items.length; i++) {
    const target = targets.get(items[i]!.value)
    if (target) return target
  }
  for (let i = index - 1; i >= 0; i--) {
    const target = targets.get(items[i]!.value)
    if (target) return target
  }
  return targets.values().next().value
}

interface NavigationOptions {
  group: RefObject<HTMLSpanElement | null>
  items: readonly TargetItem[]
  removable: boolean
  clipped: ReadonlySet<Key>
  measured: RefObject<ReadonlySet<Key>>
  input?: RefObject<HTMLInputElement | null>
  editing?: boolean
}

export function useTagNavigation({
  group,
  items,
  removable,
  clipped,
  measured,
  input,
  editing,
}: NavigationOptions) {
  const [active, setActive] = useState<Key | null>(null)
  const focused = useRef<{
    key: Key
    node: HTMLElement
    order: readonly TargetItem[]
  } | null>(null)
  const eligible = (item: TargetItem) =>
    (removable && item.removable !== false) || clipped.has(item.value)
  const current = input
    ? undefined
    : items.some(item => item.value === active && eligible(item))
      ? active
      : items.find(eligible)?.value
  function onFocus(key: Key, node: HTMLElement) {
    focused.current = { key, node, order: items }
    if (!input) setActive(key)
  }
  function onBlur() {
    const leaving = focused.current
    // Detaching a button can fire blur during a React commit. Let layout restore it first.
    queueMicrotask(() => {
      if (focused.current === leaving) focused.current = null
    })
  }
  useIsomorphicLayoutEffect(() => {
    const root = group.current
    const previous = focused.current
    if (!root || !previous) return
    const doc = root.ownerDocument
    const { node, key, order } = previous
    if (
      editing === false ||
      (doc.activeElement !== node && doc.activeElement !== doc.body)
    ) {
      focused.current = null
      return
    }
    if (doc.activeElement === node && node.matches(tagTargets)) {
      previous.order = items
      return
    }
    // A newly fixed label may acquire tabindex in the measurement render.
    if (measured.current !== clipped) return
    focused.current = null
    const buttons = new Map<Key, HTMLElement>()
    const labels = new Map<Key, HTMLElement>()
    root
      .querySelectorAll<HTMLElement>(':scope > [data-tag]')
      .forEach((tag, index) => {
        const target = tag.querySelector<HTMLElement>(tagTargets)
        if (!target) return
        const targets = target.matches(removeTarget) ? buttons : labels
        targets.set(items[index]!.value, target)
      })
    const target =
      buttons.get(key) ??
      labels.get(key) ??
      successor(order, key, buttons) ??
      input?.current ??
      successor(order, key, labels) ??
      root
    target.focus()
  })
  function onKeyDown(e: KeyboardEvent<HTMLSpanElement>) {
    if (
      (e.key === 'Delete' || e.key === 'Backspace') &&
      e.target instanceof HTMLElement &&
      e.target.hasAttribute('data-tag-label')
    ) {
      e.preventDefault()
      return
    }
    if (e.key === 'Escape' && input) {
      e.preventDefault()
      input.current?.focus()
      return
    }
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const targets = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>(tagTargets),
    )
    const index = targets.findIndex(node => node === e.target)
    const next = index + (e.key === 'ArrowLeft' ? -1 : 1)
    if (index >= 0 && next >= 0) (targets[next] ?? input?.current)?.focus()
  }
  return { current, onFocus, onBlur, onKeyDown }
}
