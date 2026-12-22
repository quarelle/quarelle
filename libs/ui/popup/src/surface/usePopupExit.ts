import { useCallback, useMemo, useRef, type RefObject } from 'react'
import { focusStayed } from './finalFocus'
import { useLanguageAnchor } from './PortalLanguage'

function focusContainer(container: HTMLElement) {
  const temporary = !container.hasAttribute('tabindex')
  if (temporary) container.tabIndex = -1
  container.focus({ preventScroll: true })
  if (temporary) {
    const release = () => {
      if (container.getAttribute('tabindex') === '-1')
        container.removeAttribute('tabindex')
    }
    if (container.ownerDocument.activeElement === container)
      container.addEventListener('blur', release, { once: true })
    else release()
  }
}

function scrollHost(button: HTMLElement) {
  for (
    let parent = button.parentElement;
    parent;
    parent = parent.parentElement
  ) {
    const { overflowX, overflowY } = getComputedStyle(parent)
    if (
      (parent.scrollHeight > parent.clientHeight &&
        /auto|scroll|hidden/.test(overflowY)) ||
      (parent.scrollWidth > parent.clientWidth &&
        /auto|scroll|hidden/.test(overflowX))
    )
      return parent
  }
  return button.ownerDocument.body
}

const unavailable = ':disabled, [aria-disabled="true"]'

function focusFallback(button: HTMLButtonElement, hidden: boolean) {
  if (hidden) {
    focusContainer(scrollHost(button))
    return
  }
  const host = button.parentElement
  if (!host) return
  const controls = Array.from(
    host.querySelectorAll<HTMLElement>(
      'button, a[href], input, select, textarea, [tabindex], [contenteditable="true"]',
    ),
  )
  const index = controls.indexOf(button)
  for (const candidate of [
    ...controls.slice(index + 1),
    ...controls.slice(0, index).reverse(),
  ]) {
    if (
      candidate.tabIndex < 0 ||
      candidate.matches(unavailable) ||
      candidate.closest('[inert], [aria-hidden="true"]') ||
      !candidate.getClientRects().length
    )
      continue
    candidate.focus({ preventScroll: true })
    if (host.ownerDocument.activeElement === candidate) return
  }
  focusContainer(host)
}

export interface PopupExit {
  actions: RefObject<{ close: () => void } | null>
  outside: RefObject<boolean>
}

export function usePopupActions<T extends { close: () => void }>() {
  const actions = useRef<T>(null)
  const outside = useRef(false)
  return useMemo(
    () => ({
      actions,
      outside,
      recordChange(next: boolean, reason: string) {
        outside.current =
          !next && (reason === 'outside-press' || reason === 'focus-out')
      },
    }),
    [],
  )
}

/** Follow the committed state, since a controlled root can decline dismissal. */
export function usePopupExit(popup?: PopupExit | null) {
  const triggerRef = useLanguageAnchor()
  const observer = useRef<MutationObserver | null>(null)
  return useCallback(
    (panel: HTMLDivElement | null) => {
      observer.current?.disconnect()
      observer.current = null
      if (!panel) return
      const positioner = panel.parentElement
      let requested = false
      const sync = () => {
        const closed = panel.hasAttribute('data-closed')
        const hidden =
          !!popup && !!positioner?.hasAttribute('data-anchor-hidden')
        if (!hidden || closed) requested = false
        if (hidden && !closed && !requested) {
          requested = true
          popup?.actions.current?.close()
        }
        // WebKit can blur a descendant when Positioner becomes inert before this callback.
        const button = triggerRef?.current
        const fallback =
          popup && button && (hidden || button.matches(unavailable))
        if (
          closed &&
          !(fallback && popup.outside.current) &&
          button &&
          (panel.contains(panel.ownerDocument.activeElement) ||
            (fallback && focusStayed(panel)))
        ) {
          if (fallback) focusFallback(button, hidden)
          else button.focus({ preventScroll: true })
        }
        panel.inert = closed
      }
      observer.current = new MutationObserver(sync)
      observer.current.observe(panel, { attributeFilter: ['data-closed'] })
      if (popup && positioner)
        observer.current.observe(positioner, {
          attributeFilter: ['data-anchor-hidden'],
        })
      sync()
    },
    [triggerRef, popup],
  )
}
