// ActionMenuItems: пункты меню действий грида — модель ядра (`useMenuItemGroups`) в виде
// кита `MenuItems`; кебаб и мини-меню (ADR 0078).
import {
  type MenuItemGroupsOptions,
  useMenuItemGroups,
} from '../../../grid/engine/src/actions/headerActions'
import { MenuItems } from './controls/MenuItems'

export type ActionMenuItemsProps = MenuItemGroupsOptions

export const ActionMenuItems = (props: ActionMenuItemsProps) => (
  <MenuItems groups={useMenuItemGroups(props)} />
)
