// Built in the same graph as the other Base UI parts (ADR 0425).
import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox'
import { Combobox as BaseCombobox } from '@base-ui/react/combobox'
import { Radio as BaseRadio } from '@base-ui/react/radio'
import { Switch as BaseSwitch } from '@base-ui/react/switch'
export { RadioGroup } from '@base-ui/react/radio-group'
import { Select as BaseSelect } from '@base-ui/react/select'
export const Checkbox = {
  Root: BaseCheckbox.Root,
  Indicator: BaseCheckbox.Indicator,
}
export const Radio = { Root: BaseRadio.Root, Indicator: BaseRadio.Indicator }
export const Switch = { Root: BaseSwitch.Root, Thumb: BaseSwitch.Thumb }
export const Combobox = {
  Root: BaseCombobox.Root,
  Trigger: BaseCombobox.Trigger,
  Portal: BaseCombobox.Portal,
  Positioner: BaseCombobox.Positioner,
  Popup: BaseCombobox.Popup,
  Input: BaseCombobox.Input,
  Empty: BaseCombobox.Empty,
  List: BaseCombobox.List,
  Item: BaseCombobox.Item,
  ItemIndicator: BaseCombobox.ItemIndicator,
  useFilteredItems: BaseCombobox.useFilteredItems,
}

export const Select = {
  Item: BaseSelect.Item,
  ItemIndicator: BaseSelect.ItemIndicator,
  ItemText: BaseSelect.ItemText,
  List: BaseSelect.List,
  Popup: BaseSelect.Popup,
  Portal: BaseSelect.Portal,
  Positioner: BaseSelect.Positioner,
  Root: BaseSelect.Root,
  Trigger: BaseSelect.Trigger,
  Value: BaseSelect.Value,
}
