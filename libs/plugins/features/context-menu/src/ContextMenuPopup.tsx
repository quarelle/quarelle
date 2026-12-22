import { ThemePortal } from '../../../../ui/theme/src/portalContainer'
// ContextMenuPopup: тело контекстного меню (Base UI Menu, контролируемый open,
// виртуальный якорь у курсора). Грузится лениво (Base UI тянет floating-ui) —
// монтируется только когда меню открыто. Пункты и разделы — модель ядра в виде кита,
// как у кебаба (ActionMenu.module.css). ADR 0030.
import { Menu } from '@base-ui/react/menu'

import { sourceOf } from '../../../../grid/engine/src/diagnostics/debugActions'
import type { GridLabels } from '../../../../grid/engine/src/localization'
import {
  type ContextMenuAction,
  type ContextMenuContext,
  type MenuItemGroupsOptions,
  useMenuItemGroups,
  useMenuSections,
} from '../../../../grid/engine/src/actions/headerActions'
import { MenuItems } from '../../../action-menu/src/controls/MenuItems'
import { MenuSections } from '../../../../ui/popup/src/menu/MenuSections'
import { PopupSurface } from '../../../../ui/popup/src/surface/PopupSurface'
import { useCloseOnGridScroll } from '../../../popup/src/useCloseOnGridScroll'
import {
  GRID_SCROLL_REASON,
  useMenuLeave,
} from '../../../popup/src/useMenuLeave'

import menuStyles from '../../../../ui/popup/src/menu/ActionMenu.module.css'
import { contextMenuLabels } from './labels'

export interface ContextMenuPopupProps {
  /** Координаты курсора (виртуальный якорь позиционера). */
  x: number
  y: number
  actions: ContextMenuAction[]
  context: ContextMenuContext
  labels: GridLabels
  /** Сессия проверки доступности (ADR 0078). */
  session?: MenuItemGroupsOptions['session']
  /** Проверить пункты вошедшего раздела в сессии (ADR 0079). */
  extendChecks?: (actions: MenuItemGroupsOptions['actions']) => void
  onClose: () => void
}

const ContextMenuItems = (props: MenuItemGroupsOptions) => (
  <MenuItems groups={useMenuItemGroups(props)} />
)

export const ContextMenuPopup = ({
  x,
  y,
  actions,
  context,
  labels,
  session,
  extendChecks,
  onClose,
}: ContextMenuPopupProps) => {
  const sections = useMenuSections(
    actions,
    context,
    labels,
    undefined,
    extendChecks,
  )
  const leave = useMenuLeave()
  useCloseOnGridScroll(true, () => {
    leave.track(false, GRID_SCROLL_REASON)
    onClose()
  })
  // Виртуальный якорь — точка курсора (нулевой прямоугольник у координат).
  const anchor = { getBoundingClientRect: () => new DOMRect(x, y, 0, 0) }

  return (
    <Menu.Root
      modal={false}
      open
      onOpenChange={(open, details) => {
        leave.track(open, details.reason)
        // Escape в разделе — уровень выше, а не закрытие (ADR 0079).
        if (!open && details.reason === 'escape-key' && sections.back()) return
        if (!open) {
          onClose()
        }
      }}
    >
      <ThemePortal primitive={Menu.Portal}>
        <PopupSurface
          positioner={
            <Menu.Positioner anchor={anchor} side="right" align="start" />
          }
          popup={
            <Menu.Popup
              aria-label={
                sections.depth > 0
                  ? sections.level.title
                  : contextMenuLabels(labels).contextMenu
              }
              finalFocus={leave.returnFocus}
            />
          }
          className={menuStyles.popup}
        >
          <MenuSections
            sections={sections}
            backLabel={labels.menuBack(sections.level.title ?? '')}
            failedLabel={labels.sectionLoadFailed}
            retryLabel={labels.loadRetry}
            onBack={event => sections.back(sourceOf(event))}
          >
            {(items, closeOnSelect) => (
              <ContextMenuItems
                actions={items}
                context={context}
                session={session}
                close={onClose}
                sections={sections}
                closeOnSelect={closeOnSelect}
              />
            )}
          </MenuSections>
        </PopupSurface>
      </ThemePortal>
    </Menu.Root>
  )
}
