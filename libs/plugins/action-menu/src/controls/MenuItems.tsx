// MenuItems: пункты меню действий по готовой модели — кебаб, мини-меню и контекстное
// меню. Пункт показывает ожидание, причину блокировки (галочка «уже сделано», замок
// «запрещено») и отказ — значком у правого края, текст в тултипе (ADR 0078).
import { useId } from 'react'

import { Menu } from '@base-ui/react/menu'

import type {
  MenuGroupModel,
  MenuItemModel,
} from '../../../../grid/engine/src/actions/menuModel'
import { Tooltip } from '../../../../ui/tooltip/src'
import { MenuGroup, MenuRow } from '../../../../ui/popup/src/menu/MenuParts'
import {
  PopupItemMark,
  type PopupItemStatus,
} from '../../../../ui/popup/src/items/PopupItem'

const statusOf = (item: MenuItemModel): PopupItemStatus | undefined =>
  item.pending
    ? 'pending'
    : item.failed || item.checkFailed
      ? 'failed'
      : item.locked
        ? 'blocked'
        : item.section
          ? 'submenu'
          : item.done || item.active
            ? 'checked'
            : undefined

const MenuItem = ({
  item,
  withIcons,
}: {
  item: MenuItemModel
  withIcons: boolean
}) => {
  const descriptionId = useId()
  const captionId = useId()
  const { tooltip, description } = item

  const slots = {
    icon: withIcons ? (item.icon ?? null) : undefined,
    label: item.label,
    hint: item.shortcut?.text ?? item.hint,
    caption:
      item.caption === undefined ? undefined : (
        <span id={captionId}>{item.caption}</span>
      ),
    end: (
      <PopupItemMark
        status={statusOf(item)}
        data-action-failed={item.failed || undefined}
        data-check-failed={item.checkFailed || undefined}
        data-action-done={item.done || undefined}
        data-action-blocked={item.locked || undefined}
      />
    ),
  }
  const node = (
    <MenuRow
      kind={item.checkbox ? 'checkbox' : 'command'}
      checked={item.checkbox ? !!item.active : undefined}
      disabled={item.disabled}
      markSelection={false}
      wrap
      render={
        <Menu.Item
          disabled={item.disabled}
          label={item.label}
          closeOnClick={item.closeOnClick}
          onClick={item.onClick}
        />
      }
      data-has-tooltip={tooltip ? '' : undefined}
      data-pending={item.pending || undefined}
      aria-busy={item.pending || undefined}
      aria-keyshortcuts={item.shortcut?.aria}
      aria-describedby={
        description ? descriptionId : item.caption ? captionId : undefined
      }
      onPointerEnter={item.preload}
      onFocus={item.preload}
      onKeyDown={item.onKeyDown}
      aria-haspopup={item.section === true ? 'menu' : item.section || undefined}
      // Только у флажка: `role={undefined}` перебил бы роль menuitem от Base UI.
      {...(item.checkbox && {
        role: 'menuitemcheckbox',
        'aria-checked': item.active,
      })}
      data-action-id={item.actionId}
      data-item-id={item.itemId}
      data-tone={item.tone}
      {...slots}
    />
  )

  return (
    <>
      <Tooltip interactive={false} title={tooltip} side="right">
        {node}
      </Tooltip>
      {description && (
        <span id={descriptionId} hidden>
          {description}
        </span>
      )}
    </>
  )
}

/** Слот значка — у всех пунктов меню, если значок есть хоть у одного: текст на одной линии. */
export const MenuItems = ({ groups }: { groups: MenuGroupModel[] }) => {
  const withIcons = groups.some(group => group.items.some(item => item.icon))
  return groups.map(group => (
    <MenuGroup
      key={group.key}
      label={group.label || undefined}
      divided={group.divided}
    >
      {group.items.map(item => (
        <MenuItem key={item.key} item={item} withIcons={withIcons} />
      ))}
    </MenuGroup>
  ))
}
