import '../../../theme/src/theme.css'
import { useUiLocale } from '../../../locale/src/UiLocaleProvider'
import { PortalLanguage, useLanguageAnchor } from '../surface/PortalLanguage'
import { Popover as Base } from '@base-ui/react/popover'
import {
  Children,
  createContext,
  createElement,
  useContext,
  type CSSProperties,
  Fragment,
  isValidElement,
  useId,
  type ReactElement,
  type ReactNode,
} from 'react'
import { PopoverSurfaceContext } from './PopoverSurfaceContext'
import { ThemePortal } from '../../../theme/src/portalContainer'
import { PopupPanel } from '../panel/PopupPanel'
import { PopupSurface } from '../surface/PopupSurface'
import { usePanelBody } from '../panel/usePanelBody'
import {
  usePopupActions,
  usePopupExit,
  type PopupExit,
} from '../surface/usePopupExit'
import clsx from 'clsx'
import scrollStyles from '../scroll/scrollFade.module.css'
import styles from '../surface/Popup.module.css'

/** A non-modal panel anchored to one button. */
export interface PopoverProps {
  /** One trigger and its content. */
  children: ReactNode
  /** Controls visibility when provided. */
  open?: boolean
  /** Initial visibility in uncontrolled mode. */
  defaultOpen?: boolean
  /** Called when the user requests a visibility change. */
  onOpenChange?: (open: boolean) => void
}

/** Props for the button that toggles the panel. */
export interface PopoverTriggerProps {
  /** One button forwarding its ref and native event handlers. */
  children: ReactElement
}

/** Props for the optional dismiss button inside a panel. */
export interface PopoverCloseProps {
  /** One button forwarding its ref and native event handlers. */
  children: ReactElement
}

/** Accessible name, placement and size of the floating dialog. */
export interface PopoverContentProps {
  /** Accessible name. Required without a non-empty direct Popover.Header. */
  label?: string
  /** Panel body, optionally including a close button. */
  children: ReactNode
  /** Preferred side. The panel may flip near an edge. */
  side?: 'top' | 'bottom' | 'left' | 'right'
  /** Preferred alignment along the trigger. */
  align?: 'start' | 'center' | 'end'
  /** Preferred outer width in pixels, by content or matching the trigger. */
  width?: number | 'content' | 'trigger'
  /** Maximum outer height in pixels, including padding, subject to theme and viewport limits. */
  maxHeight?: number
}

/** A visible title for the panel. */
export interface PopoverHeaderProps {
  /** Text or content naming the panel. */
  children: ReactNode
}
/** Scrollable panel content. */
export interface PopoverBodyProps {
  /** Text, fields or other content. */
  children: ReactNode
}
/** Actions below the scrollable content. */
export interface PopoverFooterProps {
  /** Buttons in keyboard order. */
  children: ReactNode
}

function Header({ children }: PopoverHeaderProps) {
  return <>{children}</>
}
function Footer({ children }: PopoverFooterProps) {
  return <>{children}</>
}
function Body({ children }: PopoverBodyProps) {
  return (
    <div
      ref={usePanelBody('popover')}
      className={clsx(scrollStyles.scrollFade, styles.popoverBody)}
      data-popover-body=""
    >
      {typeof children === 'string' || typeof children === 'number' ? (
        <div className={styles.panelText}>{children}</div>
      ) : (
        children
      )}
    </div>
  )
}

const Exit = createContext<PopupExit | null>(null)

/** Editors can distinguish cancellation without exposing upstream events in /ui. */
function Root({
  children,
  open,
  defaultOpen,
  onOpenChange,
  onEscape,
}: PopoverProps & { onEscape?: () => void }) {
  const exit = usePopupActions<Base.Root.Actions>()
  return (
    <PortalLanguage>
      <Exit.Provider value={exit}>
        <Base.Root
          actionsRef={exit.actions}
          modal={false}
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={(next, { reason }) => {
            exit.recordChange(next, reason)
            if (!next && reason === 'escape-key' && onEscape) onEscape()
            else onOpenChange?.(next)
          }}
        >
          {children}
        </Base.Root>
      </Exit.Provider>
    </PortalLanguage>
  )
}
function Trigger({ children }: PopoverTriggerProps) {
  return <Base.Trigger ref={useLanguageAnchor()} render={children} />
}
function Close({ children }: PopoverCloseProps) {
  return <Base.Close render={children} />
}
function hasTitle(children: ReactNode): boolean {
  return Children.toArray(children).some(node => {
    if (typeof node === 'string') return node.trim().length > 0
    if (isValidElement<PopoverHeaderProps>(node) && node.type === Fragment)
      return hasTitle(node.props.children)
    return true
  })
}

// Assign implicit keys only after separating sections. Inserting a title must
// not change the key React uses for an uncontrolled input in the body.
function splitSections(children: ReactNode) {
  let header: ReactElement<PopoverHeaderProps> | undefined
  let footer: ReactElement | undefined
  let body: ReactElement | undefined
  const main: ReactNode[] = []
  Children.forEach(children, part => {
    if (part == null) return
    if (isValidElement<PopoverHeaderProps>(part) && part.type === Header) {
      if (header) throw new Error('Use one Popover.Header at most.')
      header = part
    } else if (isValidElement(part) && part.type === Footer) {
      if (footer) throw new Error('Use one Popover.Footer at most.')
      footer = part
    } else if (isValidElement(part) && part.type === Body) {
      if (body) throw new Error('Use one Popover.Body at most.')
      body = part
    } else main.push(part)
  })
  if (body && main.length)
    throw new Error('Place all main content inside Popover.Body.')
  return {
    header: header && hasTitle(header.props.children) ? header : undefined,
    footer,
    body,
    main,
  }
}

function Content({
  label,
  children,
  side = 'bottom',
  align = 'start',
  width = 'content',
  maxHeight,
}: PopoverContentProps) {
  const { lang } = useUiLocale()
  const Surface = useContext(PopoverSurfaceContext)
  const popupRef = usePopupExit(useContext(Exit))
  const titleId = useId()
  const { header, footer, body, main } = splitSections(children)
  if (!header && !label?.trim()) {
    throw new Error(
      'Popover.Content requires a label or a non-empty direct Popover.Header.',
    )
  }
  const content = body ?? (
    <Body>{main.length === 1 ? main[0] : Children.toArray(main)}</Body>
  )
  return (
    <ThemePortal primitive={Base.Portal}>
      <PopupSurface
        className={styles.popover}
        positioner={
          <Base.Positioner
            side={side}
            align={align}
            style={
              maxHeight === undefined
                ? undefined
                : ({ '--_popover-limit': `${maxHeight}px` } as CSSProperties)
            }
          />
        }
        popup={
          <Base.Popup
            ref={popupRef}
            lang={lang}
            render={Surface ? createElement(Surface) : undefined}
            aria-label={label?.trim() || undefined}
            aria-labelledby={header && !label?.trim() ? titleId : undefined}
            style={{
              width:
                width === 'trigger'
                  ? 'var(--anchor-width)'
                  : width === 'content'
                    ? 'max-content'
                    : width,
            }}
          />
        }
      >
        <PopupPanel title={header} titleId={titleId} footer={footer}>
          {content}
        </PopupPanel>
      </PopupSurface>
    </ThemePortal>
  )
}

export const Popover = Object.assign(Root, {
  Trigger,
  Content,
  Header,
  Body,
  Footer,
  Close,
})

/** Groups a trigger, a non-modal dialog and optional dismiss buttons. */
export const PublicPopover: ((props: PopoverProps) => ReactElement) & {
  Trigger: (props: PopoverTriggerProps) => ReactElement
  Content: (props: PopoverContentProps) => ReactElement
  Header: (props: PopoverHeaderProps) => ReactElement
  Body: (props: PopoverBodyProps) => ReactElement
  Footer: (props: PopoverFooterProps) => ReactElement
  Close: (props: PopoverCloseProps) => ReactElement
} = Popover
