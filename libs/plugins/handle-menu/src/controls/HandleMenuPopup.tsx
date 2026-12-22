import { ThemePortal } from '../../../../ui/theme/src/portalContainer'
// HandleMenuPopup: меню команд у ручки — вид (Base UI Menu, контролируемый open, якорь —
// сама ручка). Грузится лениво (Base UI тянет floating-ui) — монтируется только
// открытым. Стили — общие с меню действий. Пункт с `items` открывает раздел видом `MenuSections`.
// ADR 0034, ADR 0168, ADR 0186.
import { type KeyboardEvent, type MouseEvent, type RefObject } from 'react'

import { Menu } from '@base-ui/react/menu'

import type { HandleMenuItemModel } from '../../../../grid/engine/src/actions/menuModel'
import {
  MenuSections,
  useSectionPath,
} from '../../../../ui/popup/src/menu/MenuSections'
import {
  MenuGroup,
  MenuRow,
  MenuSurface,
} from '../../../../ui/popup/src/menu/MenuParts'
import { useCloseOnGridScroll } from '../../../popup/src/useCloseOnGridScroll'
import {
  GRID_SCROLL_REASON,
  useMenuLeave,
} from '../../../popup/src/useMenuLeave'

export interface HandleMenuPopupProps {
  anchor: RefObject<HTMLElement | null>
  /** Куда вернуть фокус при закрытии; по умолчанию — якорь. */
  focusTarget?: RefObject<HTMLElement | null>
  label: string
  items: HandleMenuItemModel[]
  onClose: () => void
  /** Пункт выбран — до его обработчика (канал действий, ADR 0125). */
  onItemSelect?: (id: string, event: MouseEvent) => void
  /** Подпись строки «назад» из раздела. */
  backLabel?: (title: string) => string
}

export const HandleMenuPopup = ({
  anchor,
  focusTarget = anchor,
  label,
  items,
  onClose,
  onItemSelect,
  backLabel,
}: HandleMenuPopupProps) => {
  const sections = useSectionPath()
  const section = items.find(item => item.id === sections.path[0])
  const hasSections = items.some(item => item.items)
  const leave = useMenuLeave()
  useCloseOnGridScroll(true, () => {
    leave.track(false, GRID_SCROLL_REASON)
    onClose()
  })
  const onKeyDown = (
    event: KeyboardEvent<HTMLElement>,
    item: HandleMenuItemModel,
  ) => {
    if (event.key === 'ArrowRight' && item.items && !item.disabled) {
      event.preventDefault()
      sections.enter(item.id)
    }
  }

  const renderItem = (item: HandleMenuItemModel) => (
    <MenuRow
      key={item.id}
      wrap
      render={
        <Menu.Item
          disabled={item.disabled}
          label={item.label}
          closeOnClick={!item.items}
          onKeyDown={event => onKeyDown(event, item)}
          onClick={event => {
            onItemSelect?.(item.id, event)
            if (item.items) sections.enter(item.id)
            else item.onSelect()
          }}
        />
      }
      data-item-id={item.id}
      data-action-id={item.id}
      aria-haspopup={item.items ? 'menu' : undefined}
      label={item.label}
      section={!!item.items}
      disabled={item.disabled}
    />
  )

  return (
    <Menu.Root
      modal={false}
      open
      onOpenChange={(open, details) => {
        if (!open && details.reason === 'escape-key' && sections.back()) {
          details.cancel()
          return
        }
        leave.track(open, details.reason)
        if (!open) {
          onClose()
        }
      }}
    >
      <ThemePortal primitive={Menu.Portal}>
        <MenuSurface
          anchor={anchor}
          aria-label={section?.label ?? label}
          onKeyDown={event => {
            if (event.key === 'ArrowLeft' && sections.back()) {
              event.preventDefault()
              event.stopPropagation()
            }
          }}
          finalFocus={() =>
            leave.returnFocus() && (focusTarget.current ?? true)
          }
        >
          {hasSections ? (
            <MenuSections
              sections={{
                ...sections.model,
                level: {
                  path: sections.path,
                  title: section?.label,
                  closeOnSelect: true,
                  items: { status: 'done', items: section?.items ?? items },
                },
              }}
              backLabel={backLabel?.(section?.label ?? '') ?? ''}
              failedLabel=""
              onBack={sections.back}
            >
              {list => <MenuGroup>{list.map(renderItem)}</MenuGroup>}
            </MenuSections>
          ) : (
            <MenuGroup>{items.map(renderItem)}</MenuGroup>
          )}
        </MenuSurface>
      </ThemePortal>
    </Menu.Root>
  )
}
