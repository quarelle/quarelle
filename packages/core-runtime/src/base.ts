// Runtime bridge for core and ui. Keep the public types independent of Base UI.
import { Popover as BasePopover } from '@base-ui/react/popover'
import { Toolbar as BaseToolbar } from '@base-ui/react/toolbar'

export const Popover = {
  Root: BasePopover.Root,
  Trigger: BasePopover.Trigger,
  Portal: BasePopover.Portal,
  Positioner: BasePopover.Positioner,
  Popup: BasePopover.Popup,
}
export const Toolbar = {
  Root: BaseToolbar.Root,
  Group: BaseToolbar.Group,
  Separator: BaseToolbar.Separator,
  Button: BaseToolbar.Button,
  Input: BaseToolbar.Input,
  Link: BaseToolbar.Link,
}
