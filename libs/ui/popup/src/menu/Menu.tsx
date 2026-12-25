import * as copy from '../../../locale/src/messages'
import '../../../theme/src/theme.css'
import { optionalContent } from '../../../composition/src/composition'
import { uiText, useUiLocale } from '../../../locale/src/UiLocaleProvider'
import { PortalLanguage, useLanguageAnchor } from '../surface/PortalLanguage'
import { Menu as Base } from '@base-ui/react/menu'
import {
  Children,
  Fragment,
  isValidElement,
  useRef,
  useState,
  useMemo,
  useImperativeHandle,
  type RefObject,
  createContext,
  useContext,
  type ReactElement,
  type ReactNode,
} from 'react'
import { useIsomorphicLayoutEffect } from '../../../../runtime/react/src/useIsomorphicLayoutEffect'
import { MenuSections, useSectionPath } from './MenuSections'
import {
  usePopupActions,
  usePopupExit,
  type PopupExit,
} from '../surface/usePopupExit'
import { ThemePortal } from '../../../theme/src/portalContainer'
import { MenuSurface, MenuGroup, MenuRow } from './MenuParts'
import hidden from '../../../styles/src/visuallyHidden.module.css'
import styles from '../items/PopupGroup.module.css'
/** A non-modal menu anchored to one button. */
export interface MenuProps {
  /** Trigger and menu */
  children: ReactNode
  /** Controlled visibility */
  open?: boolean
  /**
   * Initially open
   *
   * @defaultValue `false`
   */
  defaultOpen?: boolean
  /** Visibility change request */
  onOpenChange?: (open: boolean) => void
}
/** A single button forwarding event handlers and its ref. */
export interface MenuTriggerProps {
  /** One trigger button */
  children: ReactElement
}
/** Items, groups and separators in keyboard order. */
export interface MenuContentProps {
  /** Items, groups and separators */
  children: ReactNode
  /**
   * Overrides the default “Back from …” label.
   *
   * @defaultValue Localized back action with the section title
   */
  backLabel?: (title: string) => string
}
/** A destination that replaces commands within the same menu. */
export interface MenuSectionProps {
  /** Unique section ID within the menu. */
  id: string
  /** Label of the section and its trigger. */
  title: string
  /** Content before the label */
  start?: ReactNode
  /**
   * Prevent activation
   *
   * @defaultValue `false`
   */
  disabled?: boolean
  /** Items, groups and nested sections. */
  children?: ReactNode
  /**
   * Loading state of the section commands.
   *
   * @defaultValue `'idle'`
   */
  loadingState?: 'idle' | 'loading' | 'error'
  /** Section load error title. */
  loadErrorMessage?: string
  /**
   * Retry button label.
   *
   * @defaultValue Localized retry action
   */
  retryLabel?: string
  /** Retry loading this section. */
  onRetry?: () => void
  /** Reports entry and exit, including when the menu closes. */
  onOpenChange?: (open: boolean) => void
}
/** Related items with an optional visible group label. */
export interface MenuGroupProps {
  /** Related items */
  children: ReactNode
  /** Group label */
  label?: string
}
interface RowProps {
  /** Command or setting label */
  children: string
  /** Content before the label */
  start?: ReactNode
  /** Content after the label */
  end?: ReactNode
  /**
   * Prevent activation
   *
   * @defaultValue `false`
   */
  disabled?: boolean
  /**
   * Close after activation
   *
   * @defaultValue `true`
   */
  closeOnSelect?: boolean
}
/** A command. The application owns the operation and its result. */
export interface MenuItemProps extends RowProps {
  /**
   * Emphasize a destructive action
   *
   * @defaultValue `false`
   */
  danger?: boolean
  /** Run the command */
  onSelect: () => void
}
/** An independently controlled setting. */
export interface MenuCheckboxItemProps extends RowProps {
  /**
   * Close after toggling
   *
   * @defaultValue `false`
   */
  closeOnSelect?: boolean

  /** Checked state */
  checked: boolean
  /** Next checked state */
  onCheckedChange: (checked: boolean) => void
}
/** A controlled, mutually exclusive set of choices. */
export interface MenuRadioGroupProps {
  /** Menu.RadioItem elements */
  children: ReactNode
  /** Selected value */
  value: string
  /** Selection change request */
  onValueChange: (value: string) => void
}
/** A choice inside Menu.RadioGroup. */
export interface MenuRadioItemProps extends RowProps {
  /** Item value */
  value: string
}

const MenuContext = createContext<{
  back: RefObject<(() => boolean) | null>
  open: boolean
  exit: PopupExit
} | null>(null)
const EnterContext = createContext<((id: string) => void) | null>(null)

function Root({
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  children,
}: MenuProps) {
  const [local, setLocal] = useState(defaultOpen)
  const open = controlled ?? local
  const exit = usePopupActions<Base.Root.Actions>()
  const back = useRef<(() => boolean) | null>(null)
  const context = useMemo(() => ({ back, open, exit }), [open, exit])
  return (
    <MenuContext.Provider value={context}>
      <PortalLanguage>
        <Base.Root
          open={open}
          actionsRef={exit.actions}
          modal={false}
          onOpenChange={(open, details) => {
            if (!open && details.reason === 'escape-key' && back.current?.()) {
              details.cancel()
              return
            }
            exit.recordChange(open, details.reason)
            if (controlled === undefined) setLocal(open)
            onOpenChange?.(open)
          }}
        >
          {children}
        </Base.Root>
      </PortalLanguage>
    </MenuContext.Provider>
  )
}
function Trigger({ children }: MenuTriggerProps) {
  return <Base.Trigger ref={useLanguageAnchor()} render={children} />
}

function Section({ id, title, start, disabled }: MenuSectionProps) {
  const enter = useContext(EnterContext)
  if (!enter)
    throw new Error(
      'Place Menu.Section directly in Menu.Content, Menu.Group or another Menu.Section.',
    )
  const open = () => {
    if (!disabled) enter(id)
  }
  return (
    <MenuRow
      wrap
      section
      label={title}
      icon={optionalContent(start)}
      disabled={disabled}
      data-action-id={id}
      aria-haspopup="menu"
      render={
        <Base.Item
          label={title}
          disabled={disabled}
          closeOnClick={false}
          onClick={open}
          onKeyDown={event => {
            if (event.key === 'ArrowRight') {
              event.preventDefault()
              open()
            }
          }}
        />
      }
    />
  )
}

type SectionNode = MenuSectionProps & { parent?: string }
function sectionMap(
  children: ReactNode,
  sections = new Map<string, SectionNode>(),
  parent?: string,
) {
  Children.forEach(children, child => {
    if (!isValidElement<MenuSectionProps>(child)) return
    if (child.type === Section) {
      const { id } = child.props
      if (!id || sections.has(id))
        throw new Error('Menu.Section IDs must be unique and non-empty.')
      sections.set(id, { ...child.props, parent })
      sectionMap(child.props.children, sections, id)
    } else if (child.type === Group || child.type === Fragment)
      sectionMap(child.props.children, sections, parent)
  })
  return sections
}

function reachableDepth(path: string[], sections: Map<string, SectionNode>) {
  for (const [index, id] of path.entries()) {
    const item = sections.get(id)
    if (!item || item.parent !== path[index - 1] || item.disabled) return index
    if (item.loadingState && item.loadingState !== 'idle') return index + 1
  }
  return path.length
}

function SectionSurface({
  children,
  sections,
  backLabel,
}: MenuContentProps & { sections: Map<string, SectionNode> }) {
  const context = useContext(MenuContext)!
  const { open, exit } = context
  const { model, enter, back, path } = useSectionPath(ids =>
    open ? reachableDepth(ids, sections) : 0,
  )
  useImperativeHandle(context.back, () => back, [back])
  const active = sections.get(path[path.length - 1]!)
  const previous = useRef<MenuSectionProps[]>([])
  useIsomorphicLayoutEffect(() => {
    const opened = path.map(id => sections.get(id)!)
    const before = previous.current
    previous.current = opened
    let common = 0
    while (common < opened.length && opened[common].id === before[common]?.id)
      common++
    for (const item of before.slice(common).reverse())
      item.onOpenChange?.(false)
    for (const item of opened.slice(common)) item.onOpenChange?.(true)
  }, [path, sections])
  useIsomorphicLayoutEffect(
    () => () => {
      for (const item of previous.current.reverse()) item.onOpenChange?.(false)
      previous.current = []
    },
    [],
  )
  const state = active?.loadingState
  const { lang, ru, messages } = useUiLocale()
  const failedLabel =
    active?.loadErrorMessage ||
    messages.loadCommandsError ||
    uiText(copy.loadCommandsError, ru)
  return (
    <EnterContext.Provider value={enter}>
      <MenuSurface
        popupRef={usePopupExit(exit)}
        contentOpen={open}
        {...(active ? { 'aria-labelledby': undefined } : {})}
        lang={lang}
        aria-label={active?.title}
        aria-busy={state === 'loading' || undefined}
        onKeyDown={event => {
          if (event.key === 'ArrowLeft' && back()) {
            event.preventDefault()
            event.stopPropagation()
          }
        }}
      >
        <MenuSections<ReactNode>
          sections={{
            ...model,
            retry: active?.onRetry,
            level: {
              path,
              title: active?.title,
              items:
                state === 'loading'
                  ? { status: 'loading' }
                  : state === 'error'
                    ? { status: 'failed', error: undefined }
                    : {
                        status: 'done',
                        items: [active ? active.children : children],
                      },
            },
          }}
          backLabel={
            active
              ? backLabel?.(active.title)?.trim() ||
                uiText(copy.backFrom, ru, { title: active.title })
              : ''
          }
          failedLabel={failedLabel}
          retryLabel={
            active?.retryLabel ?? messages.retry ?? uiText(copy.retry, ru)
          }
          onBack={back}
        >
          {items => items[0]}
        </MenuSections>
      </MenuSurface>
      <span role="alert" className={hidden['visually-hidden']}>
        {state === 'error' && !active?.onRetry ? failedLabel : null}
      </span>
    </EnterContext.Provider>
  )
}

function Content({ children, backLabel }: MenuContentProps) {
  const sections = sectionMap(children)
  return (
    <ThemePortal primitive={Base.Portal}>
      <SectionSurface sections={sections} backLabel={backLabel}>
        {children}
      </SectionSurface>
    </ThemePortal>
  )
}
function Group({ label, children }: MenuGroupProps) {
  return <MenuGroup label={label}>{children}</MenuGroup>
}
function Separator() {
  return <Base.Separator className={styles.separator} />
}
function Item({
  children,
  start,
  end,
  disabled,
  closeOnSelect = true,
  danger,
  onSelect,
}: MenuItemProps) {
  return (
    <MenuRow
      wrap
      label={children}
      icon={optionalContent(start)}
      end={end}
      disabled={disabled}
      data-tone={danger ? 'danger' : undefined}
      render={
        <Base.Item
          label={children}
          disabled={disabled}
          closeOnClick={closeOnSelect}
          onClick={() => onSelect()}
        />
      }
    />
  )
}
function CheckboxItem({
  children,
  start,
  end,
  disabled,
  closeOnSelect = false,
  checked,
  onCheckedChange,
}: MenuCheckboxItemProps) {
  return (
    <MenuRow
      wrap
      label={children}
      icon={optionalContent(start)}
      end={end}
      disabled={disabled}
      kind="checkbox"
      checked={checked}
      render={
        <Base.CheckboxItem
          label={children}
          disabled={disabled}
          closeOnClick={closeOnSelect}
          checked={checked}
          onCheckedChange={next => onCheckedChange(next)}
        />
      }
    />
  )
}
const Selection = createContext<string | undefined>(undefined)
function RadioGroup({ children, value, onValueChange }: MenuRadioGroupProps) {
  return (
    <Selection.Provider value={value}>
      <Base.RadioGroup
        value={value}
        onValueChange={(next: string) => onValueChange(next)}
      >
        {children}
      </Base.RadioGroup>
    </Selection.Provider>
  )
}
function RadioItem({
  children,
  start,
  end,
  disabled,
  closeOnSelect = true,
  value,
}: MenuRadioItemProps) {
  const selected = useContext(Selection)
  if (selected === undefined)
    throw new Error('Menu.RadioItem requires Menu.RadioGroup')
  return (
    <MenuRow
      wrap
      label={children}
      icon={optionalContent(start)}
      end={end}
      disabled={disabled}
      kind="radio"
      checked={selected === value}
      render={
        <Base.RadioItem
          label={children}
          disabled={disabled}
          closeOnClick={closeOnSelect}
          value={value}
        />
      }
    />
  )
}
/** Commands and settings. Use Select or ListBox for a form value. */
export const Menu = Object.assign(Root, {
  Trigger,
  Content,
  Group,
  Separator,
  Section,
  Item,
  CheckboxItem,
  RadioGroup,
  RadioItem,
})
