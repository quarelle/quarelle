import { useUiComponent, type UiRoleProps } from '@quarelle/core'

function DefaultCheckbox({
  label,
  checked,
  onCheckedChange,
}: UiRoleProps['Checkbox']) {
  return (
    <label>
      <input
        type="checkbox"
        checked={checked}
        onChange={event =>
          onCheckedChange?.(event.currentTarget.checked, event.nativeEvent)
        }
      />
      {label}
    </label>
  )
}

export function PluginOption({
  checked,
  onChange,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  const Checkbox = useUiComponent('Checkbox', DefaultCheckbox)
  return (
    // eslint-disable-next-line react-hooks/static-components -- The grid supplies a stable component for this role.
    <Checkbox
      label="Show archived"
      checked={checked}
      onCheckedChange={onChange}
    />
  )
}
