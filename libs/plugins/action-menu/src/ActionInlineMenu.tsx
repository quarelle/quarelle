// ActionInlineMenu: инлайн-действие как мини-меню (поповер) — сама иконка-кнопка
// служит триггером, раскрывая menuItems тем же телом, что и кебаб. Применяется при
// неоднозначном инлайн-клике (закрепление при обеих сторонах, inlineAsMenu).
import { useUiComponent } from '../../../grid/rendering/src/controls/components'
import { useEffect } from 'react'

import { Menu } from '@base-ui/react/menu'

import { useLocalization } from '../../../grid/engine/src/localization'
import { IconButton as BuiltinIconButton } from '../../../ui/icon-button/src'
import { useGroupHint } from '../../../grid/rendering/src/tooltip/rowHint'
import { ActionPlacement } from '../../../grid/rendering/src/ActionPlacement'
import type { ActionInlineMenuProps } from '../../../grid/engine/src/actions/headerActions/menuViewContract'
import { toneOf } from '../../../grid/engine/src/actions/headerActions'
import { ActionMenuPopup } from './ActionMenuPopup'
import { useLatest } from '../../../runtime/react/src/useLatest'
import { useCloseOnGridScroll } from '../../popup/src/useCloseOnGridScroll'
import { useClosingVisible } from '../../../grid/rendering/src/header/headerActions/useClosingVisible'
import { GRID_SCROLL_REASON, useMenuLeave } from '../../popup/src/useMenuLeave'
import {
  useAvailabilityChecks,
  useMenuSections,
} from '../../../grid/engine/src/actions/headerActions'
import { useStateWhileOpen } from '../../../grid/engine/src/actions/headerActions/useStateWhileOpen'

import { actionLook } from '../../../grid/rendering/src/header/headerActions/actionLook'

export const ActionInlineMenu = ({
  action,
  context,
  variant = 'cell',
  open,
  onOpenChange,
}: ActionInlineMenuProps) => {
  const { hint: groupHint, hintVisible: groupVisible } = useGroupHint(
    variant,
    open,
  )
  const IconButton = useUiComponent('IconButton', BuiltinIconButton)
  const labels = useLocalization()
  const [visible, onOpenChangeComplete] = useClosingVisible(open)
  useStateWhileOpen(context.table, visible)
  // Действие с разделом: мини-меню открывается сразу в нём (ADR 0079).
  const section = action.submenu ? action : undefined
  const checks = useAvailabilityChecks()
  const { extend } = checks
  const sections = useMenuSections([action], context, labels, section, items =>
    extend(items, context),
  )
  // Открытие (и первое — через ленивую заглушку): сессия проверок и загрузка раздела.
  const opened = useLatest(() => {
    if (!section) return
    checks.start([], context)
    sections.prime()
  })
  useEffect(() => {
    if (open) opened.current()
  }, [open, opened])

  const leave = useMenuLeave()
  const onMenuOpenChange = (next: boolean, details?: { reason?: string }) => {
    leave.track(next, details?.reason)
    if (!next && details?.reason === 'escape-key' && sections.back()) return
    if (!next) {
      checks.stop()
      sections.abort()
    }
    onOpenChange(next)
  }

  useCloseOnGridScroll(open, () =>
    onMenuOpenChange(false, { reason: GRID_SCROLL_REASON }),
  )

  const { active, draft, shown, label, ariaLabel } = actionLook(
    action,
    context,
    labels,
  )

  const keepVisible = shown || groupVisible
  const button = (
    <Menu.Trigger
      render={
        // eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра.
        <IconButton
          className={action.className?.(context)}
          active={active}
          draft={draft}
          tone={toneOf(action, context)}
          count={action.count?.(context)}
          label={label}
          aria-label={ariaLabel}
        >
          {action.icon(context)}
        </IconButton>
      }
    />
  )

  return (
    <Menu.Root
      modal={false}
      open={open}
      onOpenChange={onMenuOpenChange}
      onOpenChangeComplete={next => {
        onOpenChangeComplete(next)
        if (!next) sections.reset()
      }}
    >
      {/* Попап — внутри обёртки: служебные узлы портала не встают между кнопками ряда. */}
      <ActionPlacement
        variant={variant}
        active={keepVisible}
        pinned={visible}
        hint={groupHint}
        trigger={button}
      >
        {section ? (
          <ActionMenuPopup
            actions={[action]}
            context={context}
            session={checks}
            sections={sections}
            close={() => onMenuOpenChange(false)}
            finalFocus={leave.returnFocus}
            popupRef={leave.popupRef}
          />
        ) : (
          <ActionMenuPopup
            actions={[action]}
            context={context}
            finalFocus={leave.returnFocus}
            popupRef={leave.popupRef}
          />
        )}
      </ActionPlacement>
    </Menu.Root>
  )
}

ActionInlineMenu.displayName = 'ActionInlineMenu'
