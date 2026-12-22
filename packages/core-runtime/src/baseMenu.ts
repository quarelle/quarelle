// Keep menu initialization out of grids that use only Toolbar and Popover.
import { Menu as BaseMenu } from '@base-ui/react/menu'

export const Menu = {
  Root: BaseMenu.Root,
  Group: BaseMenu.Group,
  GroupLabel: BaseMenu.GroupLabel,
  Separator: BaseMenu.Separator,
  Positioner: BaseMenu.Positioner,
  Popup: BaseMenu.Popup,
  Item: BaseMenu.Item,
  RadioGroup: BaseMenu.RadioGroup,
  RadioItem: BaseMenu.RadioItem,
  CheckboxItem: BaseMenu.CheckboxItem,
  Trigger: BaseMenu.Trigger,
  Portal: BaseMenu.Portal,
}
