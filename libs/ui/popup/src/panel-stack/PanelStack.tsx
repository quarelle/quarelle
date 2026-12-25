import '../../../theme/src/theme.css'
import { animateUi } from '../../../motion/src/animateUi'
import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useIsomorphicLayoutEffect } from '../../../../runtime/react/src/useIsomorphicLayoutEffect'
import { parseDuration } from '../../../../runtime/dom/src/cssTime'
import {
  PopupLevels,
  PopupLevelTitle,
  PopupLevelBack,
  usePopupLevels,
} from '../levels/PopupLevels'
import { PopupNavItem, type NavigationItemProps } from '../levels/PopupNavItem'
import { usePanelBody } from '../panel/usePanelBody'
import { focusStayed } from '../surface/finalFocus'
import clsx from 'clsx'
import scrollStyles from '../scroll/scrollFade.module.css'
import styles from './PanelStack.module.css'
/** In-place navigation within a single panel. */
export interface PanelStackProps {
  /** ID of the root panel. */
  root: string
  /** Nested panel IDs, excluding the root. */
  path?: readonly string[]
  /**
   * Initial path for uncontrolled navigation.
   *
   * @defaultValue `[]`
   */
  defaultPath?: readonly string[]
  /** Receives the requested path. */
  onPathChange?: (path: string[]) => void
  /** Builds the accessible back button name from the parent title. */
  backLabel: (parentTitle: string) => string
  /**
   * Preserves local state in previously visited panels.
   *
   * @defaultValue `false`
   */
  keepMounted?: boolean
  /** Direct PanelStack.Panel children. */
  children: ReactNode
}
/** One named destination. */
export interface PanelStackPanelProps {
  /** Unique panel ID. */
  id: string
  /** Panel title. */
  title: string
  /** Scrollable content under the heading. */
  children: ReactNode
}
/** A navigation row bound to a destination in this stack. */
export interface PanelStackItemProps extends Pick<
  NavigationItemProps,
  'title' | 'start' | 'description' | 'value' | 'disabled'
> {
  /**
   * Prevents navigation and keeps the row focusable.
   *
   * @defaultValue Disabled when the destination is unavailable
   */
  disabled?: boolean

  /** Destination panel ID. */
  to: string
}

type Position = { scroll: number; target?: string; occurrence?: number }

type Navigation = {
  canEnter: (to: string) => boolean
  enter: (to: string) => void
}
const StackContext = createContext<Navigation | null>(null)

function Item({ to, disabled, ...props }: PanelStackItemProps) {
  const stack = useContext(StackContext)
  if (!stack) throw new Error('PanelStack.Item requires a PanelStack.')
  return (
    <PopupNavItem
      {...props}
      wrap
      data-panel-target={to}
      disabled={disabled || !stack.canEnter(to)}
      onAction={() => stack.enter(to)}
    />
  )
}

function Panel({ children }: PanelStackPanelProps) {
  return <>{children}</>
}

function Page({
  active,
  panel,
  parent,
  backLabel,
  back,
}: {
  active: boolean
  panel: PanelStackPanelProps
  parent?: string
  backLabel: PanelStackProps['backLabel']
  back: () => void
}) {
  const fade = usePanelBody('stack')
  const [visited, setVisited] = useState(active)
  if (active && !visited) setVisited(true)
  if (!active && !visited) return null
  return (
    <div className={styles.page} hidden={!active} data-panel-page={panel.id}>
      {parent !== undefined ? (
        <PopupLevelBack
          label={panel.title}
          ariaLabel={panel.title + ' — ' + backLabel(parent)}
          onClick={back}
        />
      ) : (
        <PopupLevelTitle label={panel.title} />
      )}
      <div
        className={clsx(scrollStyles.scrollFade, styles.body)}
        data-popup-scroller=""
        ref={fade}
      >
        {panel.children}
      </div>
    </div>
  )
}

function rowsFor(body: HTMLElement, target?: string) {
  return Array.from(
    body.querySelectorAll<HTMLElement>('[data-panel-target]'),
  ).filter(row => row.dataset.panelTarget === target)
}

function Root({
  root,
  path,
  defaultPath = [],
  onPathChange,
  backLabel,
  keepMounted = false,
  children,
}: PanelStackProps) {
  const [local, setLocal] = useState(defaultPath)
  const { panels, route } = useMemo(() => {
    const panels = new Map<string, PanelStackPanelProps>()
    Children.forEach(children, child => {
      if (child == null) return
      if (
        !isValidElement<PanelStackPanelProps>(child) ||
        child.type !== Panel ||
        !child.props.id ||
        panels.has(child.props.id)
      )
        throw new Error(
          'Provide direct PanelStack.Panel children with unique non-empty IDs.',
        )
      panels.set(child.props.id, child.props)
    })
    if (!panels.has(root))
      throw new Error('PanelStack requires a panel matching root.')
    const route = [root]
    for (const id of path ?? local) {
      if (!panels.has(id) || route.includes(id)) break
      route.push(id)
    }
    return { panels, route }
  }, [children, root, path, local])
  if (path === undefined && local.length >= route.length)
    setLocal(route.slice(1))
  const request = (next: string[]) => {
    if (path === undefined) setLocal(next)
    onPathChange?.(next)
  }
  const back = () => request(route.slice(1, -1))
  const [shown, setShown] = useState(route)
  // Keep the outgoing row's arrow and line breaks until its scroll position is saved.
  const canEnter = (to: string) => panels.has(to) && !shown.includes(to)
  const enter = (to: string) => {
    if (canEnter(to)) request([...route.slice(1), to])
  }
  const levels = usePopupLevels()
  const key = JSON.stringify(route)
  const currentKey = JSON.stringify(shown)
  const container = useRef<HTMLDivElement>(null)
  const previousHeight = useRef(0)
  const heightMotion = useRef<Animation | null>(null)
  const history = useRef<Position[]>([])
  const restore = useRef<Position | null>(null)
  const activeId = shown[shown.length - 1]!
  const active = panels.get(activeId) ?? panels.get(root)!
  const parent = panels.get(shown[shown.length - 2]!)?.title

  // Snapshot only an accepted change, while the previous panel is still mounted.
  useIsomorphicLayoutEffect(() => {
    if (key === currentKey && !restore.current) return
    const stack = container.current!
    // Include the space reserved around fields when the stack owns the body.
    const parentBody = stack.parentElement
    const frame =
      parentBody?.hasAttribute('data-popover-body') &&
      parentBody.childElementCount === 1
        ? parentBody
        : stack
    const page = levels.levelRef.current?.querySelector<HTMLElement>(
      '[data-panel-page]:not([hidden])',
    )
    const body = page?.querySelector<HTMLElement>('[data-popup-scroller]')
    if (key !== currentKey) {
      previousHeight.current = frame.offsetHeight
      heightMotion.current?.cancel()
      heightMotion.current = null
      const split = shown.findIndex((id, i) => route[i] !== id)
      const shared = split === -1 ? shown.length : split
      const returning = shared === route.length
      if (shared === shown.length) {
        const opener = body?.ownerDocument.activeElement?.closest<HTMLElement>(
          '[data-panel-target]',
        )
        const target =
          opener && body?.contains(opener)
            ? opener.dataset.panelTarget
            : route[shown.length]
        history.current[shown.length - 1] = {
          scroll: page?.hasAttribute('data-scroll-panel')
            ? page.scrollTop
            : (body?.scrollTop ?? 0),
          target,
          occurrence:
            body && opener ? rowsFor(body, target).indexOf(opener) : 0,
        }
      }
      restore.current = returning
        ? (history.current[route.length - 1] ?? {
            target: shown[route.length],
            scroll: 0,
          })
        : { scroll: 0 }
      // Keep only return positions belonging to the current branch.
      history.current.length = returning ? route.length - 1 : shared
      levels.go(returning ? 'back' : 'forward')
      setShown(route)
      return
    }
    const saved = restore.current
    if (!saved || !body || !page) return
    restore.current = null
    const viewport = page.hasAttribute('data-scroll-panel') ? page : body
    viewport.scrollTop = saved.scroll
    const rows = rowsFor(body, saved.target)
    const origin = rows[saved.occurrence ?? 0] ?? rows[0]
    const focus =
      origin ||
      page.querySelector<HTMLElement>('[data-popup-level-back]') ||
      body.querySelector<HTMLElement>(
        'button:not(:disabled),input:not(:disabled),[tabindex="0"]',
      ) ||
      container.current
    if (focusStayed(stack)) focus?.focus({ preventScroll: true })
    const from = previousHeight.current
    const to = frame.offsetHeight
    if (!from || !to || from === to) return
    const css = getComputedStyle(frame)
    const duration = parseDuration(
      css.getPropertyValue('--qrl-comp-motion-duration'),
    )
    if (!duration) return
    // Computed height excludes padding for content-box themes.
    const height = parseFloat(css.height)
    heightMotion.current = animateUi(
      frame,
      {
        height: [height + from - to + 'px', height + 'px'],
        overflow: ['clip', 'clip'],
      },
      {
        duration,
        easing: css.getPropertyValue('--qrl-comp-motion-easing').trim(),
      },
    )
  }, [levels, key, currentKey, route, shown])
  useIsomorphicLayoutEffect(() => () => heightMotion.current?.cancel(), [])
  return (
    <StackContext.Provider value={{ canEnter, enter }}>
      <div
        ref={container}
        tabIndex={-1}
        role="group"
        aria-label={active.title}
        className={styles.stack}
        data-panel-stack=""
        onKeyDown={event => {
          if (
            event.key !== 'Escape' ||
            event.defaultPrevented ||
            event.nativeEvent.isComposing ||
            route.length === 1 ||
            !event.currentTarget.contains(event.target as Node)
          )
            return
          event.preventDefault()
          event.stopPropagation()
          if (!event.repeat) back()
        }}
      >
        <PopupLevels
          levels={levels}
          levelKey={currentKey}
          sizing="content"
          preserveChildren={keepMounted}
        >
          {(keepMounted ? Array.from(panels.values()) : [active]).map(panel => (
            <Page
              key={panel.id}
              active={panel === active}
              panel={panel}
              parent={panel === active ? parent : undefined}
              backLabel={backLabel}
              back={back}
            />
          ))}
        </PopupLevels>
      </div>
    </StackContext.Provider>
  )
}
/** Groups a navigation stack with its named panels and destination rows. */
export const PanelStack = Object.assign(Root, { Panel, Item })
