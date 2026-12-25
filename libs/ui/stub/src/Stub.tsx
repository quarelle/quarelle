import '../../theme/src/theme.css'
import { animateUi } from '../../motion/src/animateUi'
/**
 * Заглушка (ADR 0123, ES11): иллюстрация или иконка, заголовок, описание и действие по
 * центру. Встроенные заглушки грида рисуются ею; приложение собирает ею свои.
 */
import {
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
  useCallback,
  useRef,
} from 'react'

import clsx from 'clsx'

import { parseDuration } from '../../../runtime/dom/src/cssTime'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'
import { assignRef } from '../../../runtime/react/src/assignRef'
import { Tooltip } from '../../tooltip/src'
import { useClippedText } from '../../tooltip/src/useClippedText'

import styles from './Stub.module.css'

export interface StubProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'title' | 'children'
> {
  /** Decorative illustration. Hidden when space is limited. */
  media?: ReactNode
  /** Required title describing the current state. */
  title: string
  /** Cause or next step. Shows up to two lines. */
  description?: string
  /** Action available in this state. */
  action?: ReactNode
  /**
   * Illustration size, typography and spacing.
   *
   * @defaultValue `'default'`
   */
  size?: 'default' | 'compact'
}
/**
 * Высота содержимого без иллюстрации и место, которое она займёт вместе с зазором. Размеры —
 * дробные и без трансформаций: округления целых высот в рамке по содержимому и масштаб
 * поповера на анимации прятали бы иллюстрацию.
 */
const layoutHeight = (element: Element) =>
  parseFloat(getComputedStyle(element).height) || 0

const mediaFits = (
  root: HTMLElement,
  media: HTMLElement,
  content: HTMLElement,
) => {
  const style = getComputedStyle(root)
  const width =
    parseFloat(style.width) -
    parseFloat(style.paddingLeft) -
    parseFloat(style.paddingRight) -
    parseFloat(style.borderLeftWidth) -
    parseFloat(style.borderRightWidth)
  if (parseFloat(getComputedStyle(media).width) > width + 0.5) return false
  const gap = parseFloat(style.rowGap) || 0
  const needed =
    parseFloat(style.borderTopWidth) +
    parseFloat(style.borderBottomWidth) +
    parseFloat(style.paddingTop) +
    parseFloat(style.paddingBottom) +
    layoutHeight(content) +
    layoutHeight(media) +
    gap
  // Allow CSS serialization noise, but not a half pixel that rounds up to a scrollbar.
  return needed <= parseFloat(style.height) + 0.01
}

export const Stub = forwardRef<HTMLDivElement, StubProps>(function Stub(
  { media, title, description, action, size = 'default', className, ...rest },
  ref,
) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const setRoot = useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node
      assignRef(ref, node)
    },
    [ref],
  )
  const mediaRef = useRef<HTMLSpanElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const measured = useRef<HTMLSpanElement | null>(null)
  const animations = useRef<Animation[]>([])
  const stopMotion = useCallback(() => {
    for (const animation of animations.current) animation.cancel()
    animations.current = []
  }, [])
  useIsomorphicLayoutEffect(() => stopMotion, [stopMotion])
  const {
    ref: descriptionRef,
    clipped,
    tabIndex,
  } = useClippedText<HTMLParagraphElement>()

  // Начальный размер проверяем до первого кадра. Скрытие иллюстрации меняет
  // размер наблюдаемых узлов, поэтому ответ на ResizeObserver — в другом кадре.
  const hasMedia = media != null && media !== false
  const parts = `${hasMedia}|${title}|${description ?? ''}|${action != null}`
  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current
    const mediaNode = mediaRef.current
    const content = contentRef.current
    if (!root || !content) return
    if (!mediaNode) {
      root.removeAttribute('data-media-hidden')
      measured.current = null
      stopMotion()
      return
    }
    const measure = () => {
      // Измеряем и скрытый рисунок в текущем размере, в том числе в рамке по содержимому.
      const hidden = mediaNode.hidden
      const before = content.getBoundingClientRect().top
      if (hidden) mediaNode.hidden = false
      const fits = mediaFits(root, mediaNode, content)
      if (!fits) mediaNode.hidden = true
      const initial = measured.current !== mediaNode
      measured.current = mediaNode
      if (hidden === mediaNode.hidden) {
        if (
          hidden &&
          animations.current.length &&
          root.scrollHeight > root.clientHeight
        )
          stopMotion()
        return
      }
      if (fits) root.removeAttribute('data-media-hidden')
      else root.dataset.mediaHidden = 'true'
      if (initial) return

      // Capture the in-flight position before cancelling a previous crossing.
      stopMotion()
      const css = getComputedStyle(root)
      const duration = parseDuration(
        css.getPropertyValue('--qrl-comp-motion-duration'),
      )
      if (!duration || root.scrollHeight > root.clientHeight) return
      const after = content.getBoundingClientRect()
      const dy = Math.min(
        before - after.top,
        root.getBoundingClientRect().bottom - after.bottom,
      )
      if (Math.abs(dy) < 0.5) return
      const easing = css.getPropertyValue('--qrl-comp-motion-easing').trim()
      const move = animateUi(
        content,
        { transform: [`translateY(${dy}px)`, 'none'] },
        { duration, easing },
      )
      if (!move) return
      animations.current.push(move)
      if (fits) {
        // Reveal the picture once the text has moved out of its way.
        const reveal = animateUi(
          mediaNode,
          [{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }],
          { duration },
        )
        if (reveal) animations.current.push(reveal)
      }
    }
    measure()
    let frame = 0
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    })
    observer.observe(root)
    for (const child of root.children) observer.observe(child)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [parts, size, media, stopMotion])

  return (
    <div
      ref={setRoot}
      data-qrl-ui=""
      className={clsx(styles.stub, className)}
      data-stub=""
      data-size={size}
      {...rest}
    >
      {hasMedia && (
        <span ref={mediaRef} className={styles.media} aria-hidden="true">
          {media}
        </span>
      )}
      <div className={styles.content} ref={contentRef}>
        <p className={styles.title} data-stub-title="">
          {title}
        </p>
        {description && (
          <Tooltip title={description} overflowOnly disabled={!clipped}>
            <p
              ref={descriptionRef}
              tabIndex={tabIndex}
              className={styles.description}
              data-stub-description=""
            >
              {description}
            </p>
          </Tooltip>
        )}
        {action}
      </div>
    </div>
  )
})
