import { forwardRef, type PropsWithoutRef } from 'react'
import { Autocomplete, TextField } from '@mui/material'
import type { UiComponents, UiRoleProps } from '@quarelle/core'

type Props = PropsWithoutRef<UiRoleProps['Combobox']>
type Option = Props['options'][number]

const MaterialCombobox = forwardRef<{ focus(): void }, Props>(
  function MaterialCombobox(props, ref) {
    return (
      <Autocomplete<Option, boolean, boolean, false>
        size="small"
        multiple={props.multiple}
        disableClearable
        disableCloseOnSelect={props.multiple}
        open={props.open}
        onOpen={() => props.onOpenChange(true)}
        onClose={() => props.onOpenChange(false)}
        slotProps={{ popper: { container: props.portalContainer } }}
        loading={props.status === 'loading'}
        loadingText={props.loadingLabel}
        noOptionsText={props.emptyLabel}
        options={props.options}
        filterOptions={options => options}
        getOptionKey={option => option.value}
        getOptionDisabled={option => !!option.disabled}
        isOptionEqualToValue={(a, b) => a.value === b.value}
        inputValue={props.query}
        onInputChange={(_, text, reason) => {
          if (reason === 'input') props.onQueryChange(text)
        }}
        value={props.multiple ? [...props.value] : props.value}
        onChange={(_, next) => {
          if (props.multiple && Array.isArray(next))
            props.onValueChange(next.map(o => o.value))
          if (!props.multiple && !Array.isArray(next) && next)
            props.onValueChange(next.value)
        }}
        renderInput={params => (
          <TextField {...params} inputRef={ref} label={props.label} />
        )}
      />
    )
  },
)
export const components = { Combobox: MaterialCombobox } satisfies UiComponents
