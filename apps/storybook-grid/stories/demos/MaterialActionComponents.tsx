import { forwardRef } from 'react'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import CircularProgress from '@mui/material/CircularProgress'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import type { UiRoleProps } from '@quarelle/core'
const ActionButton = forwardRef<HTMLButtonElement, UiRoleProps['IconButton']>(
  function MenuButton(
    {
      label,
      tooltip,
      tooltipSide,
      tooltipWhenDisabled: _tooltipWhenDisabled,
      variant: _variant,
      shape: _shape,
      size: _size,
      focusableWhenDisabled: _focusableWhenDisabled,
      render: _render,
      disabledClassName: _disabledClassName,
      activeIcon: _activeIcon,
      indicator: _indicator,
      indicatorTone: _indicatorTone,
      active,
      count,
      draft,
      tone,
      pending,
      children,
      'data-action-running': running,
      ...bindings
    },
    ref,
  ) {
    const button = (
      <IconButton
        {...bindings}
        ref={ref}
        size="small"
        sx={{ '& > .MuiSvgIcon-root': { minWidth: 20, minHeight: 20 } }}
        color={tone === 'danger' ? 'error' : 'primary'}
        aria-label={bindings['aria-label'] ?? label}
        aria-busy={running || pending || undefined}
        data-active={active || undefined}
        data-draft={draft || undefined}
        data-count={count || undefined}
        onClick={pending ? undefined : bindings.onClick}
      >
        {running || pending ? (
          <CircularProgress size={18} color="inherit" aria-hidden />
        ) : (
          children
        )}
      </IconButton>
    )
    return (tooltip || label) && !bindings.disabled ? (
      <Tooltip
        title={tooltip ?? label}
        placement={tooltipSide ?? 'top'}
        describeChild
        disableInteractive
        enterTouchDelay={500}
        leaveTouchDelay={0}
      >
        {button}
      </Tooltip>
    ) : (
      button
    )
  },
)
/** Placeholder before rows arrive: the round 26px small MUI icon button. */
export const MaterialActionButton = Object.assign(ActionButton, {
  skeleton: { width: 26, height: 26, radius: '50%' },
})
export const MaterialMenuSurface = forwardRef<
  HTMLDivElement,
  UiRoleProps['MenuSurface']
>(function MaterialMenuSurface(props, ref) {
  return (
    <Box {...props} ref={ref} data-material-menu="" sx={{ boxShadow: 4 }} />
  )
})
export function MaterialMenuGroupLabel({
  children,
}: UiRoleProps['MenuGroupLabel']) {
  return (
    <Box component="span" sx={{ color: 'text.secondary', fontWeight: 600 }}>
      {children}
    </Box>
  )
}
export function MaterialMenuContent({
  icon,
  label,
  hint,
  caption,
  end,
}: UiRoleProps['MenuItemContent']) {
  return (
    <>
      <ListItemIcon
        sx={{
          minWidth: 24,
          alignSelf: 'center',
          justifyContent: 'center',
          color: 'primary.main',
          '& .MuiSvgIcon-root': { minWidth: 22, minHeight: 22 },
        }}
      >
        {icon}
      </ListItemIcon>
      <ListItemText
        sx={{ my: 0, alignSelf: 'center' }}
        data-popup-item-label=""
        slotProps={{
          primary: {
            sx: {
              fontSize: 'var(--qrl-comp-popup-font-size)',
              lineHeight: 1.4,
            },
          },
          secondary: { sx: { fontSize: '0.75rem', lineHeight: 1.35 } },
        }}
        primary={label}
        secondary={caption}
      />
      {hint}
      <Box
        component="span"
        sx={{
          display: 'inline-flex',
          alignSelf: 'center',
          '&:empty': { display: 'none' },
        }}
      >
        {end}
      </Box>
    </>
  )
}
