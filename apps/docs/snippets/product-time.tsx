import { type UiComponents, type UiRoleProps } from '@quarelle/core'

function ProductTime({
  label,
  value,
  onValueChange,
  onEnter,
}: UiRoleProps['TimeField']) {
  return (
    <input
      type="time"
      aria-label={label}
      value={value}
      onChange={event => onValueChange(event.currentTarget.value)}
      onKeyDown={event => {
        if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
          event.preventDefault()
          onEnter(event.currentTarget.value)
        }
      }}
    />
  )
}

export const components = { TimeField: ProductTime } satisfies UiComponents
