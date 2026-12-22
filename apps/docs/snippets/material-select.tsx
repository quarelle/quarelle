import { forwardRef, type PropsWithoutRef } from 'react'
import { MenuItem, Select } from '@mui/material'
import type { UiComponents, UiRoleProps } from '@quarelle/core'

type Props = PropsWithoutRef<UiRoleProps['Select']>
const numeric = (props: Props): props is Extract<Props, { value: number }> =>
  typeof props.value === 'number'
const MaterialSelect = forwardRef<{ focus(): void }, Props>(
  function MaterialSelect(props, ref) {
    const { options, label, fullWidth, portalContainer, onOpenChange } = props
    return (
      <Select
        value={props.value}
        fullWidth={fullWidth}
        size="small"
        inputRef={ref}
        SelectDisplayProps={{ 'aria-label': label }}
        MenuProps={{ container: portalContainer }}
        onOpen={() => onOpenChange(true)}
        onClose={() => onOpenChange(false)}
        onChange={event => {
          const key = event.target.value
          if (numeric(props)) {
            if (typeof key === 'number') props.onValueChange(key)
          } else if (typeof key === 'string') props.onValueChange(key)
        }}
      >
        {options.map(o => (
          <MenuItem key={o.value} value={o.value}>
            {o.label}
          </MenuItem>
        ))}
      </Select>
    )
  },
)
export const components = { Select: MaterialSelect } satisfies UiComponents
