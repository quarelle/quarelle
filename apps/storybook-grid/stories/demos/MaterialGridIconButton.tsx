import { cloneElement, forwardRef, type ReactElement } from 'react'
import IconButton from '@mui/material/IconButton'
import { type UiRoleProps } from '@quarelle/core'
import { IconButton as KitIconButton } from '@quarelle/ui'

export const MaterialGridIconButton = forwardRef<
  HTMLButtonElement,
  UiRoleProps['IconButton']
>(function MaterialGridIconButton({ render, ...props }, ref) {
  const button = (
    <IconButton
      size="small"
      color="primary"
      sx={{
        '&&': { color: 'primary.main' },
        '&&[aria-disabled="true"]': { color: 'action.disabled' },
        '&&:hover:not([aria-disabled="true"])': {
          backgroundColor: 'action.hover',
        },
      }}
    />
  )
  const target = render
    ? cloneElement(render as ReactElement<{ render: ReactElement }>, {
        render: button,
      })
    : button
  return <KitIconButton {...props} ref={ref} render={target} />
})
