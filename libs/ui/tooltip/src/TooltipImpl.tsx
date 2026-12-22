import { TooltipPlacementContext } from './placement'
import { ThemePortal } from '../../theme/src/portalContainer'
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'
import clsx from 'clsx'
import {
  useCallback,
  useEffect,
  useContext,
  useRef,
  useMemo,
  type ReactNode,
  type RefObject,
  type Ref,
} from 'react'

import {
  usePortalThemeData,
  usePortalThemeClass,
} from '../../theme/src/portalTheme'
import { useOptionalRoleComponent } from '../../roles/src/useRoleComponent'
import { TooltipContext } from './TooltipContext'
import type { TooltipProps, TooltipSide } from './tooltipProps'
import styles from './Tooltip.module.css'

export interface TooltipPopupProps extends Pick<
  TooltipProps,
  | 'align'
  | 'alignOffset'
  | 'sideOffset'
  | 'avoidCollisions'
  | 'maxWidth'
  | 'arrow'
> {
  cursor?: DOMRect
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Якорь позиционирования — триггер, отрисованный эагерно в `Tooltip`. */
  anchor: RefObject<Element | null>
  popupRef?: Ref<HTMLDivElement>
  title: ReactNode
  side: TooltipSide
  interactive?: boolean
  onAnchorHidden?: () => void
  onPointerEnter?: () => void
  onPointerLeave?: () => void
}

/**
 * Base UI-попап подсказки. Живёт в отдельном чанке: `@base-ui/react/tooltip` тянет
 * floating-ui-позиционирование, поэтому грузится лениво, а не в начальный бандл.
 * Открытием управляет родительский `Tooltip` (контролируемый `open`) — попап лишь
 * позиционируется у внешнего `anchor` и отображается; из-за этого потеря hover при
 * догрузке чанка исключена.
 */
const TooltipPopup = ({
  open,
  onOpenChange,
  anchor,
  popupRef,
  title,
  side,
  align,
  alignOffset,
  sideOffset = 6,
  avoidCollisions = true,
  arrow = true,
  maxWidth,
  cursor,
  interactive = false,
  onAnchorHidden,
  onPointerEnter,
  onPointerLeave,
}: TooltipPopupProps) => {
  const target = useMemo(
    () => (cursor ? { getBoundingClientRect: () => cursor } : anchor),
    [cursor, anchor],
  )
  const placement = useContext(TooltipPlacementContext)
  const observeAnchor = placement?.observeAnchor
  const observePanel = placement?.observePanel
  useEffect(() => {
    if (open && onAnchorHidden && anchor.current)
      return observeAnchor?.(anchor.current, onAnchorHidden)
  }, [anchor, open, onAnchorHidden, observeAnchor])
  const stop = useRef<(() => void) | undefined>(undefined)
  const observer = useRef<MutationObserver | null>(null)
  const positioner = useCallback(
    (node: HTMLDivElement | null) => {
      observer.current?.disconnect()
      stop.current?.()
      stop.current = undefined
      if (!node || !open || !onAnchorHidden) return
      const panel = node.querySelector<HTMLElement>('[data-tooltip-popup]')
      if (observePanel && anchor.current && panel)
        stop.current = observePanel(anchor.current, panel, sideOffset)
      let requested = false
      const sync = () => {
        const hidden = node.hasAttribute('data-anchor-hidden')
        if (hidden && !requested) onAnchorHidden()
        requested = hidden
      }
      observer.current = new MutationObserver(sync)
      observer.current.observe(node, {
        attributeFilter: ['data-anchor-hidden'],
      })
      sync()
    },
    [open, onAnchorHidden, anchor, sideOffset, observePanel],
  )
  const themeClass = usePortalThemeClass()
  const Surface = useOptionalRoleComponent(TooltipContext)
  const themeData = usePortalThemeData()
  return (
    <BaseTooltip.Root open={open} onOpenChange={onOpenChange}>
      <ThemePortal primitive={BaseTooltip.Portal}>
        <BaseTooltip.Positioner
          ref={positioner}
          anchor={target}
          side={side}
          sideOffset={sideOffset}
          align={align}
          alignOffset={alignOffset}
          collisionAvoidance={
            avoidCollisions
              ? undefined
              : { side: 'none', align: 'none', fallbackAxisSide: 'none' }
          }
          className={clsx(
            themeClass,
            styles.positioner,
            avoidCollisions && !Surface && styles.bounded,
            !interactive && styles.passThrough,
          )}
          {...themeData}
        >
          <BaseTooltip.Popup
            ref={popupRef}
            // eslint-disable-next-line react-hooks/static-components -- ADR 0243: the role comes from this grid.
            render={Surface ? <Surface /> : undefined}
            className={clsx(
              themeClass,
              !Surface && styles.content,
              interactive && styles.selectable,
            )}
            style={
              maxWidth === undefined
                ? themeData.style
                : { ...themeData.style, maxWidth }
            }
            role="tooltip"
            data-tooltip-popup=""
            onPointerEnter={interactive ? onPointerEnter : undefined}
            onPointerLeave={interactive ? onPointerLeave : undefined}
          >
            {title}
            {arrow && !Surface && (
              <BaseTooltip.Arrow className={styles.arrow}>
                <svg width="12" height="6" viewBox="0 0 12 6" aria-hidden>
                  <path d="M0 0 H12 L6 6 Z" />
                </svg>
              </BaseTooltip.Arrow>
            )}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </ThemePortal>
    </BaseTooltip.Root>
  )
}

export default TooltipPopup
