import { useGroupHint, useMenuHint } from '../../tooltip/rowHint'
// Ленивая граница кебаб-/инлайн-меню: `@base-ui/react/menu` тянет
// floating-ui-позиционирование, поэтому ActionMenu/ActionInlineMenu живут в
// отдельном чанке. Обёртки эагерные: держат состояние `open` и рисуют
// плейсхолдер-триггер, пока чанк грузится. Клик по плейсхолдеру ставит `open`, а
// контролируемый impl открывается сразу после догрузки — без потери клика. Замену
// плейсхолдера ведёт состояние (`usePreloaded`), а не повтор Suspense-границы: React
// может отложить этот повтор до следующего рендера кнопки, и тогда она сменится
// посреди клика.
import {
  actionDetailOf,
  actionOwnerOf,
} from '../../../../engine/src/actions/actionOwners'
import { type ComponentType, useState } from 'react'
import { usePluginView } from '../../../../engine/src/extensions/pluginViews'
import { usePanelOpening } from '../../../../engine/src/actions/headerActions/usePanelOpening'
import { commonOptionsOf } from '../../../../engine/src/assembly/commonFeature'

import { useLocalization } from '../../../../engine/src/localization'
import { useLazyPopover } from '../../../../engine/src/actions/lazyOpening'
import {
  preloadable,
  usePreloaded,
} from '../../../../../runtime/react/src/preloadable'
import { useUiComponent } from '../../controls/components'
import { IconButton as BuiltinIconButton } from '../../../../../ui/icon-button/src'
import { ActionPlacement } from '../../ActionPlacement'
import { useIcons } from '../../icons'
import {
  countActiveActions,
  preloadActionPanel,
  type SlotAction,
} from '../../../../engine/src/actions/headerActions'
import { kebabActive } from './kebabActive'
import type {
  ActionMenuProps,
  ActionInlineMenuProps,
  MenuViews,
  MenuViewProvider,
} from '../../../../engine/src/actions/headerActions/menuViewContract'
import type { ActionPanelProps } from './ActionPanel'
import { type PanelButtonState, panelButtonProps } from './usePanelOpening'
import {
  type KebabState,
  useKebabState,
} from '../../../../engine/src/actions/headerActions/useKebabState'

import styles from '../../../../../ui/popup/src/menu/ActionMenu.module.css'
import { actionLook } from './actionLook'
import { logWarn } from '../../../../../runtime/diagnostics/src/logger'
import { menuActionLabel } from '../../../../engine/src/actions/actions'

function useActionMenus(table: ActionMenuProps['context']['table']) {
  const provider = usePluginView<MenuViewProvider>(
    commonOptionsOf(table).pluginViews,
    'ActionMenus',
  )
  if (!provider) {
    logWarn(
      table,
      'Custom action menu unavailable. Add actionMenus() from @quarelle/plugins to the table plugins.',
      'missing-action-menus',
    )
  }
  return provider?.()
}

const ActionPanelImpl = preloadable(() =>
  import('./ActionPanel').then(m => m.ActionPanel),
)

type Variant = 'cell' | 'row'

/** Ожидание и ошибка загрузки модуля — для кнопки-заглушки (ADR 0061). */
const loadingOf = (
  popover: ReturnType<typeof useLazyPopover>,
): PanelButtonState => ({
  pending: popover.trigger.pending,
  onIntent: () => {},
  onCancel: popover.opening.cancel,
  onFocus: popover.trigger.onFocus,
})

/** Фолбэк кебаб-триггера: тот же IconButton с иконкой ⋮, но без Base UI-обвязки. */
const KebabPlaceholder = ({
  variant,
  open,
  onOpen,
  onTouchContact,
  loading,
  activeCount,
  active,
  kebab,
}: {
  variant: Variant
  activeCount: number
  /** Включён кебаб — узел бабла только у кебаба с включаемыми действиями (ADR 0129). */
  active: boolean | undefined
  open: boolean
  onOpen: () => void
  onTouchContact: (held: boolean) => void
  loading: PanelButtonState
  kebab: KebabState
}) => {
  const MenuButton = useUiComponent('IconButton', BuiltinIconButton)
  const { menu: MenuIcon } = useIcons()

  const trigger = (
    // eslint-disable-next-line react-hooks/static-components -- ADR 0243: роль выбирает существующий тип из карты приложения.
    <MenuButton
      className={styles.trigger}
      label={kebab.title}
      aria-label={kebab.ariaLabel}
      aria-haspopup="menu"
      aria-expanded={open}
      data-action-menu={variant}
      data-action-running={kebab.running || undefined}
      onPointerDownCapture={event => {
        if (event.pointerType === 'touch') onTouchContact(true)
      }}
      onPointerCancel={() => onTouchContact(false)}
      onClick={onOpen}
      onPointerLeave={kebab.leave}
      active={active}
      {...panelButtonProps(loading)}
    >
      <MenuIcon width={16} height={16} />
    </MenuButton>
  )

  const {
    ref: hintRef,
    hint,
    visible: hintVisible,
  } = useMenuHint(variant, open || loading.pending)
  const shown =
    hintVisible || open || loading.pending || activeCount > 0 || kebab.running
  return (
    <ActionPlacement
      variant={variant}
      hintRef={hintRef}
      hint={hint}
      trigger={trigger}
      active={variant === 'row' ? undefined : shown}
      pinned={variant === 'row' && shown}
    />
  )
}

/** Фолбэк инлайн-триггера: кнопка действия без Base UI-обвязки. */
const InlinePlaceholder = ({
  action,
  context,
  variant,
  open,
  onOpen,
  loading,
  popup = 'menu',
}: {
  action: SlotAction
  context: any
  variant: Variant
  open: boolean
  onOpen: () => void
  loading?: PanelButtonState
  popup?: 'menu' | 'dialog'
}) => {
  const { hint: groupHint, hintVisible: groupVisible } = useGroupHint(
    variant,
    open || !!loading?.pending,
  )
  const IconButton = useUiComponent('IconButton', BuiltinIconButton)
  const labels = useLocalization()

  const { active, draft, shown, label, ariaLabel } = actionLook(
    action,
    context,
    labels,
  )

  const keepVisible = shown || groupVisible
  const button = (
    // eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра.
    <IconButton
      className={action.className?.(context)}
      active={active}
      draft={draft}
      count={action.count?.(context)}
      label={label}
      aria-label={ariaLabel}
      aria-haspopup={popup}
      aria-expanded={open}
      onClick={onOpen}
      {...panelButtonProps(loading)}
    >
      {action.icon(context)}
    </IconButton>
  )

  return (
    <ActionPlacement
      variant={variant}
      active={keepVisible || !!loading?.pending}
      pinned={open}
      hint={groupHint}
      trigger={button}
    />
  )
}

type MenuProps = Pick<ActionMenuProps, 'actions' | 'context' | 'variant'>
const PluginActionMenu = (props: MenuProps) => {
  const Host = usePluginView<ComponentType<MenuProps>>(
    commonOptionsOf(props.context.table).pluginViews,
    props.variant === 'row'
      ? 'rowActionMenu/MenuHost'
      : 'headerActionMenu/MenuHost',
  )
  // eslint-disable-next-line react-hooks/static-components -- ADR 0246: плагин передаёт стабильный тип компонента.
  return Host ? <Host {...props} /> : <BuiltinActionMenu {...props} />
}

export const ActionMenu = (props: MenuProps) =>
  props.variant === 'row' || props.context.header ? (
    <PluginActionMenu {...props} />
  ) : (
    <BuiltinActionMenu {...props} />
  )

const BuiltinActionMenu = (props: MenuProps) => {
  const views = useActionMenus(props.context.table)
  return views ? <CollapsedMenu {...props} impl={views.collapsed} /> : null
}

/** Кебаб схлопнутых действий слота. Base UI-меню грузится лениво. */
const CollapsedMenu = ({
  actions,
  context,
  variant = 'cell',
  impl: ActionMenuImpl,
}: MenuProps & { impl: MenuViews['collapsed'] }) => {
  const labels = useLocalization()
  const menu = useLazyPopover(
    context.table,
    ActionMenuImpl,
    labels => (variant === 'row' ? labels.rowMenu : labels.headerMenu),
    true,
    {
      plugin: variant === 'row' ? 'rowActionMenu' : 'headerActionMenu',
      detail: () => actionDetailOf(context),
    },
  )
  const activeCount = countActiveActions(actions, context)
  const label = variant === 'row' ? labels.rowMenu : labels.headerMenu
  const kebab = useKebabState(
    actions,
    context,
    {
      label,
      ariaLabel: activeCount
        ? labels.withActiveCount(label, activeCount)
        : label,
    },
    menu.open,
    menu.onOpenChange,
  )
  const loading: PanelButtonState = {
    pending: menu.trigger.pending,
    onIntent: kebab.intent,
    onFocus: menu.trigger.onFocus,
    onCancel: () => {
      menu.opening.cancel()
      kebab.leave()
    },
  }
  // Keep the touched DOM node until the compatibility click, even if the menu chunk arrives during a long press.
  const [touchContact, setTouchContact] = useState(false)
  const placeholder = (
    <KebabPlaceholder
      variant={variant}
      activeCount={activeCount}
      active={kebabActive(actions, activeCount)}
      open={menu.open}
      onTouchContact={setTouchContact}
      onOpen={() => {
        setTouchContact(false)
        kebab.openChange(true)
      }}
      loading={loading}
      kebab={kebab}
    />
  )
  if (!menu.ready || touchContact) return placeholder

  return (
    <ActionMenuImpl.Component
      fallback={placeholder}
      actions={actions}
      context={context}
      variant={variant}
      open={menu.open}
      onOpenChange={kebab.openChange}
      kebab={kebab}
    />
  )
}

type InlineProps = Omit<ActionInlineMenuProps, 'open' | 'onOpenChange'>

export const ActionInlineMenu = (props: InlineProps) => {
  const views = useActionMenus(props.context.table)
  return views ? <InlineMenu {...props} impl={views.inline} /> : null
}

/** Инлайн-действие как мини-меню (поповер). Base UI-меню грузится лениво. */
const InlineMenu = ({
  action,
  context,
  variant = 'cell',
  impl: ActionInlineMenuImpl,
}: InlineProps & { impl: MenuViews['inline'] }) => {
  const menu = useLazyPopover(
    context.table,
    ActionInlineMenuImpl,
    labels => menuActionLabel(action, context, labels),
    true,
    {
      plugin: actionOwnerOf(action),
      detail: () => ({ ...actionDetailOf(context), action: action.id }),
    },
  )
  const placeholder = (
    <InlinePlaceholder
      action={action}
      context={context}
      variant={variant}
      open={menu.open}
      onOpen={() => menu.onOpenChange(true)}
      loading={loadingOf(menu)}
    />
  )
  if (!menu.ready) return placeholder

  return (
    <ActionInlineMenuImpl.Component
      fallback={placeholder}
      action={action}
      context={context}
      variant={variant}
      open={menu.open}
      onOpenChange={menu.onOpenChange}
    />
  )
}

/**
 * Инлайн-действие с панелью (поповер). Base UI-поповер грузится лениво; поповер
 * открывается, когда готово содержимое панели (`SlotAction.preload`).
 */
export const ActionPanel = ({
  action,
  context,
  variant = 'cell',
}: Omit<ActionPanelProps, 'open' | 'onOpenChange' | 'loading'>) => {
  const [open, setOpen] = useState(false)
  const opening = usePanelOpening(context)
  const onOpenChange = (next: boolean) => {
    if (next)
      opening.request(action, () => setOpen(true), undefined, ActionPanelImpl)
    else {
      opening.cancel()
      setOpen(false)
    }
  }
  const loading: PanelButtonState = {
    pending: opening.pending,
    onIntent: () => preloadActionPanel(action, context),
    onCancel: opening.cancel,
  }
  const ready = usePreloaded(ActionPanelImpl)
  const placeholder = (
    <InlinePlaceholder
      action={action}
      context={context}
      variant={variant}
      open={open}
      onOpen={() => onOpenChange(true)}
      loading={loading}
      popup="dialog"
    />
  )
  if (!ready) return placeholder

  return (
    <ActionPanelImpl.Component
      fallback={placeholder}
      action={action}
      context={context}
      variant={variant}
      open={open}
      onOpenChange={onOpenChange}
      loading={loading}
    />
  )
}
