import { useRef } from 'react'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'

export function radioItems(group: HTMLElement) {
  return Array.from(
    group.querySelectorAll<HTMLElement>('[role="radio"]'),
  ).filter(item => item.closest('[role="radiogroup"]') === group)
}

export function available(item: HTMLElement) {
  return !item.matches('[aria-disabled="true"],[data-disabled],:disabled')
}

// Base UI owns movement inside the group. Reconcile only the next Tab stop
// and the case where the focused node no longer exists.
export function useRadioNavigation() {
  const ref = useRef<HTMLDivElement>(null)
  useIsomorphicLayoutEffect(() => {
    const group = ref.current
    if (!group) return
    let focused: HTMLElement | undefined
    let index = 0
    const doc = group.ownerDocument
    function sync() {
      if (!group?.isConnected) return
      const items = radioItems(group)
      const current = items.find(item => item === doc.activeElement)
      if (current) {
        focused = current
        index = items.indexOf(current)
        return
      }
      const removed =
        focused && !focused.isConnected && doc.activeElement === doc.body
      focused = undefined
      const selected = items.find(
        item => item.getAttribute('aria-checked') === 'true',
      )
      const fallback = removed
        ? (items.slice(index).find(available) ??
          items.slice(0, index).reverse().find(available))
        : items.find(available)
      const next =
        selected && available(selected)
          ? selected
          : (fallback ?? selected ?? items[0])
      for (const item of items) {
        const tabIndex = item === next ? 0 : -1
        if (item.tabIndex !== tabIndex) item.tabIndex = tabIndex
      }
      if (removed && next && available(next))
        next.focus({ preventScroll: true })
    }
    const observer = new MutationObserver(sync)
    observer.observe(group, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['aria-checked', 'aria-disabled', 'tabindex'],
    })
    const leave = () => queueMicrotask(sync)
    group.addEventListener('focusin', sync)
    group.addEventListener('focusout', leave)
    sync()
    return () => {
      observer.disconnect()
      group.removeEventListener('focusin', sync)
      group.removeEventListener('focusout', leave)
    }
  }, [])
  return ref
}
