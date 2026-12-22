import { ThemePortal } from '../../../ui/theme/src/portalContainer'
// ActionMenuPopup: тело меню действий (Base UI portal + popup). Общая часть кебаба
// (ActionMenu) и инлайн-поповера (ActionInlineMenu); пункты — ActionMenuItems.
import type { Ref } from 'react'

import { Menu } from '@base-ui/react/menu'

import { MenuSurface } from '../../../ui/popup/src/menu/MenuParts'
import type { SlotAction } from '../../../grid/engine/src/actions/headerActions'
import { ActionMenuItems, type ActionMenuItemsProps } from './ActionMenuItems'
import { ActionMenuSections } from './ActionMenuSections'
import type { MenuSections } from '../../../grid/engine/src/actions/headerActions'

interface ActionMenuPopupProps {
  actions: SlotAction[]
  context: unknown
  /** Сессия проверки доступности (ADR 0078). */
  session?: ActionMenuItemsProps['session']
  /** Закрыть меню после повторной проверки, разрешившей действие. */
  close?: () => void
  /** Пункт действия с панелью открывает её вместо `onSelect`. */
  onOpenPanel?: (action: SlotAction) => void
  /** Разделы меню (ADR 0079); без них — один уровень. */
  sections?: MenuSections
  /** Куда вернуть фокус при закрытии (Base UI `finalFocus`). */
  finalFocus?: () => boolean
  popupRef?: Ref<HTMLDivElement>
}

export const ActionMenuPopup = ({
  actions,
  context,
  session,
  close,
  onOpenPanel,
  sections,
  finalFocus,
  popupRef,
}: ActionMenuPopupProps) => {
  return (
    <ThemePortal primitive={Menu.Portal}>
      <MenuSurface
        role={sections?.level.panel ? 'dialog' : 'menu'}
        popupRef={popupRef}
        finalFocus={finalFocus}
        aria-label={
          sections && sections.depth > 0 ? sections.level.title : undefined
        }
      >
        {sections ? (
          <ActionMenuSections
            sections={sections}
            context={context}
            session={session}
            close={close}
            onOpenPanel={onOpenPanel}
          />
        ) : (
          <ActionMenuItems
            actions={actions}
            context={context}
            session={session}
            close={close}
            onOpenPanel={onOpenPanel}
          />
        )}
      </MenuSurface>
    </ThemePortal>
  )
}
