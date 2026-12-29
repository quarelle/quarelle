import { trackPhysicalScroll } from '../../../runtime/dom/src/physicalScroll'
// Тултип у обрезанного текста ячейки (ADR 0075): один на грид. Обработчики висят на
// контейнере прокрутки, обрезка проверяется у текста под указателем в момент наведения.
import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { INPUT_MODALITY_ATTR } from '../../engine/src/input/inputModality'
import {
  OVERFLOW_TITLE as TITLE,
  SHOW_FULL_TEXT_EVENT,
  isTruncated,
} from '../../engine/src/overflowText'
import { TooltipPopup } from '../../../ui/tooltip/src/Tooltip'
import {
  LONG_PRESS_MS,
  LONG_PRESS_SLOP,
} from '../../../runtime/dom/src/longPress'
import { preloadable } from '../../../runtime/react/src/preloadable'
const FullText = preloadable(() =>
  import('./FullTextPopover').then(m => m.default),
)
const TRIGGER = '[data-full-text-trigger]'
const INTERACTIVE =
  'button, a, input, select, textarea, [role="button"], [contenteditable="true"]'
const OPEN_DELAY = 200
const CLOSE_DELAY = 150

const titleUnder = (target: EventTarget | null): HTMLElement | null => {
  if (!(target instanceof Element) || target.closest(INTERACTIVE)) {
    return null
  }
  return target.closest<HTMLElement>(TITLE)
}

interface Controls {
  hide: () => void
  hideSoon: () => void
  keepOpen: () => void
  expand: () => void
  toggle: (open: boolean) => void
}

interface OverflowTooltipProps {
  getScrollElement: () => HTMLElement | null
}

export const OverflowTooltip = ({ getScrollElement }: OverflowTooltipProps) => {
  // Якорь попапа меняется только при открытии: при закрытии попап доигрывает выход на месте.
  const anchorRef = useRef<HTMLElement | null>(null)
  const popupRef = useRef<HTMLDivElement | null>(null)
  const controls = useRef<Controls | null>(null)
  const [tip, setTip] = useState<{
    text: string
    open: boolean
    anchor: HTMLElement
    full?: boolean
  }>()
  const stop = useRef<(() => void) | undefined>(undefined)
  const measure = useCallback((panel: HTMLDivElement | null) => {
    stop.current?.()
    popupRef.current = panel
    const positioner = panel?.parentElement
    if (!panel || !positioner) return
    const win = panel.ownerDocument.defaultView!
    let frame = 0
    const check = () => {
      win.cancelAnimationFrame(frame)
      frame = win.requestAnimationFrame(() => {
        if (!panel.isConnected || !panel.hasAttribute('data-open')) return
        // The animated popup scales during entry. Its positioner has the final size.
        const rect = positioner.getBoundingClientRect()
        const viewport = panel.ownerDocument.documentElement
        if (
          rect.top < -0.5 ||
          rect.left < -0.5 ||
          rect.bottom > viewport.clientHeight + 0.5 ||
          rect.right > viewport.clientWidth + 0.5
        )
          controls.current?.expand()
      })
    }
    const observer = new ResizeObserver(check)
    observer.observe(panel)
    win.addEventListener('resize', check)
    stop.current = () => {
      win.cancelAnimationFrame(frame)
      observer.disconnect()
      win.removeEventListener('resize', check)
    }
  }, [])

  useEffect(() => {
    const root = getScrollElement()
    if (!root) {
      return
    }
    let timer: ReturnType<typeof setTimeout> | undefined
    // Текст, у которого тултип открыт или ждёт задержки.
    let current: HTMLElement | null = null
    let shown = false
    let full = false
    let dialog = false
    let explicit = false
    const isTrigger = (target: EventTarget | null) =>
      target instanceof Element && !!target.closest(TRIGGER)
    let pressed = false
    /** Удержание пальцем обрезанного текста без контекстного меню (ADR 0231, §6). */
    let press: {
      id: number
      x: number
      y: number
      timer: ReturnType<typeof setTimeout>
    } | null = null
    let held = false
    const stopPress = () => {
      if (press) clearTimeout(press.timer)
      press = null
    }

    const hide = () => {
      clearTimeout(timer)
      current = null
      dialog = false
      if (full) {
        full = false
        shown = false
        setTip(undefined)
        return
      }
      if (shown) {
        shown = false
        setTip(prev => prev && { ...prev, open: false })
      }
    }
    const hideSoon = () => {
      if (dialog || (full && isTrigger(root.ownerDocument.activeElement)))
        return
      if (!shown) {
        hide()
        return
      }
      clearTimeout(timer)
      timer = setTimeout(hide, CLOSE_DELAY)
    }
    const keepOpen = () => {
      if (shown) clearTimeout(timer)
    }
    const show = (title: HTMLElement, delay = OPEN_DELAY) => {
      if (dialog) return
      if (full && title === current && delay === 0) {
        controls.current?.toggle(true)
        return
      }
      if (title === current && (shown || delay > 0)) {
        keepOpen()
        return
      }
      hide()
      current = title
      explicit = delay === 0
      void TooltipPopup.load()
      // Обрезка — на момент показа: кнопки ячейки к этому времени уже раскрылись.
      timer = setTimeout(() => {
        const text = title.textContent?.trim()
        if (!text || !title.isConnected || !isTruncated(title)) {
          current = null
          return
        }
        anchorRef.current = title
        shown = true
        setTip({ text, anchor: title, open: true })
      }, delay)
    }
    controls.current = {
      hide,
      hideSoon,
      keepOpen,
      expand() {
        if (!shown || full || !current) return
        full = true
        dialog = explicit
        const open = dialog
        setTip(prev => prev && { ...prev, full: true, open })
      },
      toggle(open) {
        keepOpen()
        dialog = open
        setTip(prev => prev && { ...prev, open })
      },
    }

    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || event.buttons !== 0 || pressed) {
        return
      }
      if (dialog) return
      if (full && isTrigger(event.target)) {
        keepOpen()
        return
      }
      const title = titleUnder(event.target)
      if (title) {
        show(title)
      } else if (current) {
        hideSoon()
      }
    }
    const onPointerLeave = (event: PointerEvent) => {
      // React may dispatch enter on the portal before the native leave on the grid.
      if (
        event.relatedTarget instanceof Node &&
        popupRef.current?.contains(event.relatedTarget)
      ) {
        keepOpen()
        return
      }
      if (current) {
        hideSoon()
      }
    }
    const onPointerDown = (event: PointerEvent) => {
      if (isTrigger(event.target)) return
      pressed = true
      held = false
      hide()
      stopPress()
      // С контекстным меню удержание открывает его, а текст — его пункт (ADR 0231, §6).
      if (
        event.pointerType !== 'touch' ||
        !event.isPrimary ||
        root.hasAttribute('data-context-menu-touch')
      )
        return
      const title = titleUnder(event.target)
      if (!title) return
      press = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        timer: setTimeout(() => {
          press = null
          held = true
          show(title, 0)
        }, LONG_PRESS_MS),
      }
    }
    const onPointerMove = (event: PointerEvent) => {
      if (
        press?.id === event.pointerId &&
        Math.hypot(event.clientX - press.x, event.clientY - press.y) >
          LONG_PRESS_SLOP
      )
        stopPress()
    }
    const onPointerUp = () => {
      pressed = false
      stopPress()
    }
    // Отпускание после удержания — не нажатие на ячейку.
    const onTouchEnd = (event: TouchEvent) => {
      if (held && event.cancelable) event.preventDefault()
      held = false
    }
    const onShowFullText = (event: Event) => {
      const title = (event.target as Element | null)?.closest?.<HTMLElement>(
        TITLE,
      )
      if (title) show(title, 0)
    }
    // Firefox can send a scroll notification after layout at the same offset.
    const moved = trackPhysicalScroll(root)
    const onScroll = () => {
      if (!moved()) return
      stopPress()
      // Снять открытую панель до перемера позиции у сдвинувшегося якоря
      // в ResizeObserver. Обычная прокрутка не требует синхронного коммита.
      if (dialog) flushSync(hide)
      else hide()
    }
    const onFocusOut = (event: FocusEvent) => {
      if (dialog || isTrigger(event.relatedTarget)) return
      hide()
    }
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target
      if (isTrigger(target)) {
        keepOpen()
        return
      }
      if (
        !(target instanceof HTMLElement) ||
        // Фокус от клавиатуры: `:focus-visible` или последний ввод — клавиша; фокусу от скрипта
        // после мыши браузер `:focus-visible` не даёт, как и кольцу фокуса (ADR 0084, CB5).
        !(
          target.matches(':focus-visible') ||
          document.documentElement.getAttribute(INPUT_MODALITY_ATTR) ===
            'keyboard'
        ) ||
        target.closest(INTERACTIVE)
      ) {
        return
      }
      const title = target.querySelector<HTMLElement>(TITLE)
      if (title) {
        show(title)
      }
    }

    root.addEventListener('pointerover', onPointerOver)
    root.addEventListener('pointerleave', onPointerLeave)
    root.addEventListener('pointerdown', onPointerDown, true)
    root.addEventListener('pointermove', onPointerMove)
    root.addEventListener('touchend', onTouchEnd)
    root.addEventListener(SHOW_FULL_TEXT_EVENT, onShowFullText)
    root.addEventListener('scroll', onScroll, { passive: true })
    root.addEventListener('focusin', onFocusIn)
    root.addEventListener('focusout', onFocusOut)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    return () => {
      clearTimeout(timer)
      stopPress()
      controls.current = null
      root.removeEventListener('pointerover', onPointerOver)
      root.removeEventListener('pointerleave', onPointerLeave)
      root.removeEventListener('pointerdown', onPointerDown, true)
      root.removeEventListener('pointermove', onPointerMove)
      root.removeEventListener('touchend', onTouchEnd)
      root.removeEventListener(SHOW_FULL_TEXT_EVENT, onShowFullText)
      root.removeEventListener('scroll', onScroll)
      root.removeEventListener('focusin', onFocusIn)
      root.removeEventListener('focusout', onFocusOut)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
    }
  }, [getScrollElement])

  const remove = useCallback(() => controls.current?.hide(), [])
  if (tip?.full) {
    return (
      <FullText.Component
        anchor={tip.anchor}
        text={tip.text}
        open={tip.open}
        onOpenChange={open => controls.current?.toggle(open)}
        onRemove={remove}
      />
    )
  }
  if (!tip) {
    return null
  }
  return (
    <TooltipPopup.Component
      fallback={null}
      open={tip.open}
      // Escape и нажатие вне тултипа закрывает сам Base UI.
      onOpenChange={next => {
        if (!next) {
          controls.current?.hide()
        }
      }}
      anchor={anchorRef}
      popupRef={measure}
      side="top"
      title={tip.text}
      interactive
      onPointerEnter={() => controls.current?.keepOpen()}
      onPointerLeave={() => controls.current?.hideSoon()}
    />
  )
}
