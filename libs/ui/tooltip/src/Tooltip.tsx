import { trackPhysicalScroll } from '../../../runtime/dom/src/physicalScroll'
import '../../theme/src/theme.css'
import type { TooltipProps } from './tooltipProps'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ElementType,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'

import { hasContent } from '../../composition/src/composition'
import { isOverflowing, watchOverflow } from './overflow'
import {
  trackInput,
  isKeyboardInput,
  claimHint,
  hasVisibleHint,
  cancelPending,
  scheduleHint,
} from './tooltipIntent'
import clsx from 'clsx'
import triggerStyles from './TooltipTrigger.module.css'
import { useLatest } from '../../../runtime/react/src/useLatest'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'
import { useForwardedNode } from '../../../runtime/react/src/assignRef'
import {
  LONG_PRESS_MS,
  LONG_PRESS_SLOP,
} from '../../../runtime/dom/src/longPress'
import { preloadable } from '../../../runtime/react/src/preloadable'
import { REACT_MAJOR } from '../../../runtime/react/src/reactVersion'

export { isOverflowing, isKeyboardInput }

export type { TooltipProps, TooltipSide } from './tooltipProps'

// Base UI-попап тянет floating-ui-позиционирование — держим его в отдельном чанке
// и подгружаем при первом наведении. Триггер рендерится эагерно, открытием
// управляет обёртка (контролируемый `open`), поэтому догрузка чанка лишь
// задерживает появление попапа, но не теряет наведение.
export const TooltipPopup = preloadable(() =>
  import('./TooltipImpl').then(module => module.default),
)

/** Пауза перед закрытием наводимой подсказки: указатель успевает перейти на неё. */
const CLOSE_DELAY = 150
const noop = () => {}

// React 19 кладёт ref элемента в props, React 18 — в `element.ref` (в 19 обращение к нему предупреждает).

const elementRef = (element: ReactElement): Ref<HTMLElement> | undefined =>
  REACT_MAJOR >= 19
    ? (element.props as TriggerProps).ref
    : (element as unknown as { ref?: Ref<HTMLElement> }).ref

interface TriggerProps {
  'aria-label'?: string
  'aria-description'?: string
  'aria-describedby'?: string
  className?: string
  children?: ReactNode
  tabIndex?: number
  role?: string
  contentEditable?: boolean | string
  ref?: Ref<HTMLElement>
  onPointerEnter?: (event: PointerEvent) => void
  onPointerLeave?: (event: PointerEvent) => void
  onPointerDown?: (event: PointerEvent) => void
  onPointerMove?: (event: PointerEvent) => void
  onPointerUp?: (event: PointerEvent) => void
  onPointerCancel?: (event: PointerEvent) => void
  onContextMenu?: (event: MouseEvent) => void
  onFocus?: (event: FocusEvent) => void
  onBlur?: (event: FocusEvent) => void
}

const hasText = (node: ReactNode) =>
  typeof node === 'number' || (typeof node === 'string' && node.trim() !== '')

/** Show supplemental information on hover or keyboard focus. */
export const Tooltip = ({
  title,
  children,
  disabled = false,
  side = 'top',
  delayDuration = 200,
  overflowOnly = false,
  longPress = overflowOnly,
  shown,
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  interactive = true,
  closeDelay = interactive ? CLOSE_DELAY : 0,
  followCursor,
  anchor,
  ...placement
}: TooltipProps) => {
  const anchorRef = useRef<HTMLElement | null>(null)
  const popupRef = useRef<HTMLDivElement | null>(null)
  const leftByPointer = useRef(false)
  useEffect(trackInput, [])
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  // Монтируем чанк попапа только после первого взаимодействия и держим смонтированным.
  const active = !disabled && hasContent(title)
  const [open, setOpen] = useState(defaultOpen && active)
  const visible = controlled ?? (open || !!shown)
  const [mounted, setMounted] = useState(visible)
  if (visible && !mounted) setMounted(true)
  const [cursor, setCursor] = useState<DOMRect>()
  if (!followCursor && cursor) setCursor(undefined)
  const request = useLatest((next: boolean) => {
    if (controlled === undefined) setOpen(next)
    if (next !== visible) onOpenChange?.(next)
  })

  const childRef = elementRef(children)
  const {
    onPointerEnter,
    onPointerLeave,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    onContextMenu,
    onFocus,
    onBlur,
  } = children.props as TriggerProps
  // Удержание пальца: ждущее и открывшее подсказку.
  const press = useRef<{
    id: number
    x: number
    y: number
    timer: ReturnType<typeof setTimeout>
    cleanup: () => void
  } | null>(null)
  const [held, setHeld] = useState(false)
  const stopPress = () => {
    if (press.current) clearTimeout(press.current.timer)
    press.current?.cleanup()
    press.current = null
  }
  const setAnchor = useForwardedNode(anchorRef, childRef)

  const cancelDelay = useRef<() => void>(noop)
  const unwatch = useRef<() => void>(noop)
  const stopWaiting = useCallback(() => {
    cancelDelay.current()
    unwatch.current()
    cancelDelay.current = unwatch.current = noop
  }, [])
  const automatic = controlled === undefined && !shown
  const hide = useCallback(
    (reason?: 'pointer-leave') => {
      stopWaiting()
      leftByPointer.current = reason === 'pointer-leave'
      clearTimeout(timer.current)
      request.current(false)
      setHeld(false)
    },
    [request, stopWaiting],
  )

  const begin = useLatest((source: 'focus' | 'pointer', immediate = false) => {
    const target = anchorRef.current
    if (!target || !active) return
    const owner = target.ownerDocument
    clearTimeout(timer.current)
    cancelDelay.current()
    if (overflowOnly && !isOverflowing(target)) return
    cancelPending(owner)
    setMounted(true)
    if (visible) return
    // Reverse the same exit transition without starting a second hover delay.
    const resume =
      source === 'pointer' &&
      automatic &&
      leftByPointer.current &&
      !hasVisibleHint(owner) &&
      popupRef.current?.hasAttribute('data-ending-style') &&
      popupRef.current
        .getAnimations()
        .some(animation => animation.playState === 'running')
    if (resume) leftByPointer.current = false

    if (delayDuration > 0 && !resume && !immediate) {
      cancelDelay.current = scheduleHint(
        owner,
        delayDuration,
        () => {
          if (!overflowOnly || isOverflowing(target)) request.current(true)
        },
        () => unwatch.current(),
      )
    } else request.current(true)
  })
  const show = useCallback(
    (source: 'pointer' | 'focus', immediate = false) => {
      stopWaiting()
      const target = anchorRef.current
      if (target && overflowOnly && automatic) {
        unwatch.current = watchOverflow(target, clipped => {
          if (clipped) begin.current(source)
          else {
            cancelDelay.current()
            request.current(false)
          }
        })
      }
      begin.current(source, immediate)
    },
    [automatic, overflowOnly, begin, request, stopWaiting],
  )
  useIsomorphicLayoutEffect(() => {
    const owner = anchorRef.current?.ownerDocument
    if (!owner || !active || !visible) return
    return claimHint(owner, automatic ? hide : undefined)
  }, [active, visible, automatic, hide])

  // Подсказку, открытую удержанием, закрывают следующее касание и прокрутка.
  useEffect(() => {
    if (!held) return
    // React делегирует touchend пассивно. Отменяем только отпускание после просмотра.
    const trigger = anchorRef.current
    const release = (event: TouchEvent) => {
      if (event.cancelable) event.preventDefault()
    }
    trigger?.addEventListener('touchend', release, {
      passive: false,
      once: true,
    })
    const close = (event: Event) => {
      if (
        event.type === 'pointerdown' &&
        (trigger?.contains(event.target as Node) ||
          popupRef.current?.contains(event.target as Node))
      )
        return
      request.current(false)
      setHeld(false)
    }
    window.addEventListener('pointerdown', close, true)
    window.addEventListener('scroll', close, true)
    return () => {
      trigger?.removeEventListener('touchend', release)
      window.removeEventListener('pointerdown', close, true)
      window.removeEventListener('scroll', close, true)
    }
  }, [held, request])
  if (!active && open) setOpen(false)
  if ((!active || !longPress) && held) setHeld(false)
  useEffect(() => {
    return () => {
      clearTimeout(timer.current)
      stopWaiting()
      stopPress()
    }
  }, [active, longPress, overflowOnly, stopWaiting, automatic])

  const hideSoon = () => {
    if (!visible) stopWaiting()
    clearTimeout(timer.current)
    if (!visible) return
    if (closeDelay > 0)
      timer.current = setTimeout(() => hide('pointer-leave'), closeDelay)
    else hide('pointer-leave')
  }

  const keepOpen = () => clearTimeout(timer.current)

  // Заголовок появился у триггера, уже сфокусированного с клавиатуры или под курсором
  // (причина пришла ответом), — событий focus и pointerenter больше не будет. Только
  // появление, не монтирование: строки, проезжающие под курсором, подсказку не открывают.
  const wasActive = useRef(active)
  useEffect(() => {
    const anchor = anchorRef.current
    const appeared = active && !wasActive.current
    wasActive.current = active
    if (!appeared || !anchor) {
      return
    }
    const focused =
      isKeyboardInput() && anchor === anchor.ownerDocument.activeElement
    if (focused) show('focus', true)
    else if (anchor.matches(':hover')) show('pointer', true)
  }, [active, show])

  const trackCursor = (event: PointerEvent) => {
    if (followCursor && event.pointerType === 'mouse') {
      setCursor(new DOMRect(event.clientX, event.clientY, 0, 0))
    }
  }
  const Trigger = children.type as ElementType
  const props = children.props as TriggerProps
  // Explicit descriptions can already combine the name and the hint.
  const text =
    active && !overflowOnly && hasText(title) ? String(title).trim() : ''
  const description =
    text &&
    !props['aria-describedby'] &&
    !props['aria-description'] &&
    text !== props['aria-label'] &&
    !(hasText(props.children) && text === String(props.children).trim())
      ? { 'aria-description': text }
      : undefined
  const textTrigger =
    Trigger === 'span' &&
    props.tabIndex != null &&
    !props.role &&
    !props.contentEditable &&
    (Array.isArray(props.children)
      ? props.children.some(hasText)
      : hasText(props.children))
  const waitForMove = useRef(false)
  const handlers = active && {
    onPointerEnter: (event: PointerEvent) => {
      onPointerEnter?.(event)
      if (event.pointerType === 'touch') return
      // Reflow can move a trigger under a stationary pointer while a different
      // tag has keyboard focus. Only a pointer move should replace its hint.
      waitForMove.current = !!anchorRef.current?.closest('[data-hover-on-move]')
      if (waitForMove.current) return
      trackCursor(event)
      show('pointer')
    },
    onPointerLeave: (event: PointerEvent) => {
      onPointerLeave?.(event)
      if (waitForMove.current) {
        waitForMove.current = false
        return
      }
      // Палец, открывший подсказку удержанием, уходит с триггера при отпускании.
      if (held && event.pointerType === 'touch') return
      hideSoon()
    },
    onPointerDown: (event: PointerEvent) => {
      onPointerDown?.(event)
      if (followCursor) setCursor(undefined)
      hide()
      stopPress()
      if (
        !longPress ||
        event.pointerType !== 'touch' ||
        !event.isPrimary ||
        (overflowOnly && !isOverflowing(anchorRef.current))
      )
        return
      const { pointerId: id, clientX: x, clientY: y } = event
      const owner = event.currentTarget.ownerDocument.defaultView ?? window
      // Firefox may dispatch scroll after layout without moving a scroll container.
      const offsets = new Map<Element, () => boolean>()
      for (let node = anchorRef.current; node; node = node.parentElement) {
        offsets.set(node, trackPhysicalScroll(node))
      }
      const onScroll = ({ target }: Event) => {
        if (target instanceof Element) {
          const moved = offsets.get(target)
          if (moved && !moved()) return
        }
        stopPress()
      }
      owner.addEventListener('scroll', onScroll, true)
      press.current = {
        id,
        x,
        y,
        cleanup: () => owner.removeEventListener('scroll', onScroll, true),
        timer: setTimeout(() => {
          stopPress()
          if (overflowOnly && !isOverflowing(anchorRef.current)) return
          setMounted(true)
          request.current(true)
          setHeld(true)
        }, LONG_PRESS_MS),
      }
    },
    onPointerMove: (event: PointerEvent) => {
      onPointerMove?.(event)
      trackCursor(event)
      if (waitForMove.current && event.pointerType !== 'touch') {
        waitForMove.current = false
        show('pointer')
      }
      const at = press.current
      if (
        at?.id === event.pointerId &&
        Math.hypot(event.clientX - at.x, event.clientY - at.y) > LONG_PRESS_SLOP
      )
        stopPress()
    },
    onPointerUp: (event: PointerEvent) => {
      onPointerUp?.(event)
      stopPress()
    },
    onPointerCancel: (event: PointerEvent) => {
      onPointerCancel?.(event)
      stopPress()
    },
    // Своё удержание вместо системного меню Android.
    onContextMenu: (event: MouseEvent) => {
      onContextMenu?.(event)
      if (longPress && (press.current || held)) event.preventDefault()
    },
    onFocus: (event: FocusEvent) => {
      onFocus?.(event)
      // Только фокус с клавиатуры: фокус от нажатия мышью или возвращённый после
      // закрытия меню подсказку не открывает — указатель может быть уже далеко.
      if (isKeyboardInput()) {
        setCursor(undefined)
        show('focus')
      }
    },
    onBlur: (event: FocusEvent) => {
      onBlur?.(event)
      hide()
    },
  }

  // Один элемент триггера при любом заголовке: появление подсказки не перемонтирует
  // его — иначе фокус на нём теряется (Firefox, WebKit). Ключ — только заданный:
  // `key={null}` стал бы ключом «null».
  return (
    <>
      <Trigger
        {...(children.key === null ? {} : { key: children.key })}
        {...(children.props as object)}
        {...description}
        {...(textTrigger && {
          className: clsx(props.className, triggerStyles.text),
        })}
        ref={setAnchor}
        {...handlers}
      />

      {active && mounted && (
        <TooltipPopup.Component
          fallback={null}
          open={visible}
          {...placement}
          onOpenChange={next => (next ? request.current(true) : hide())}
          anchor={anchor ?? anchorRef}
          popupRef={popupRef}
          onAnchorHidden={shown && controlled === undefined ? undefined : hide}
          cursor={followCursor ? cursor : undefined}
          side={side}
          title={title}
          interactive={interactive}
          onPointerEnter={keepOpen}
          onPointerLeave={hideSoon}
        />
      )}
    </>
  )
}
