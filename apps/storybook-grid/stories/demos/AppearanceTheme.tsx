import type { PropsWithChildren } from 'react'
import Box from '@mui/material/Box'
import styles from './AppearanceTheme.module.css'
import { createTheme, ThemeProvider } from '@mui/material/styles'
import { amber, teal } from '@mui/material/colors'

const materialThemes = {
  light: createTheme({
    palette: {
      mode: 'light',
      primary: { main: teal[800] },
      secondary: { main: amber[900] },
    },
  }),
  dark: createTheme({
    palette: {
      mode: 'dark',
      primary: { main: teal[200] },
      secondary: { main: amber[300] },
      background: { default: '#0d191a', paper: '#142324' },
    },
  }),
}

export type DesignSystem = 'Quarelle' | 'Material UI' | 'HeroUI'

export function AppearanceTheme({
  system,
  dark,
  children,
}: PropsWithChildren<{ system: DesignSystem; dark: boolean }>) {
  if (system === 'Quarelle') return <>{children}</>
  if (system === 'HeroUI')
    return (
      <div className={styles.hero} data-theme={dark ? 'dark' : 'light'}>
        {children}
      </div>
    )
  const theme = materialThemes[dark ? 'dark' : 'light']
  const { palette } = theme
  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          '& .data-grid-theme': {
            '--qrl-sys-bg': palette.background.default,
            '--qrl-sys-fg': palette.text.primary,
            '--qrl-sys-surface': palette.background.paper,
            '--qrl-sys-elevated':
              'color-mix(in srgb, var(--qrl-sys-accent) 15%, var(--qrl-sys-surface))',
            '--qrl-sys-muted': dark ? teal[900] : teal[100],
            '--qrl-sys-stripe': dark ? '#192c2c' : '#f5faf9',
            '--qrl-comp-toolbar-bg': dark ? '#193736' : teal[50],
            '--qrl-comp-toolbar-divider-color': palette.primary.main,
            '--qrl-comp-status-bar-divider-color': palette.primary.main,
            '--qrl-comp-button-color': palette.primary.main,
            '--qrl-sys-border': palette.divider,
            '--qrl-sys-accent': palette.primary.main,
            '--qrl-sys-accent-fg': palette.primary.contrastText,
            '--qrl-sys-ring': palette.primary.main,
            '--qrl-sys-radius': `${theme.shape.borderRadius}px`,
            '--qrl-sys-font-family':
              theme.typography.fontFamily ?? 'sans-serif',
            '--qrl-sys-radius-inner': 'var(--qrl-sys-radius)',
            '--qrl-sys-radius-outer': 'var(--qrl-sys-radius)',
            '--qrl-comp-checkbox-radius': 'var(--qrl-sys-radius)',
            '--qrl-comp-skeleton-radius': 'var(--qrl-sys-radius)',
            '--qrl-sys-danger': palette.error.main,
            '--qrl-sys-info': palette.info.main,
            '--qrl-sys-warning': palette.warning.main,
            '--qrl-sys-success': palette.success.main,
            '--qrl-sys-success-strong': dark
              ? palette.success.light
              : palette.success.dark,
            '--qrl-sys-unsaved': dark
              ? palette.warning.light
              : palette.warning.dark,
            '--qrl-sys-changed': palette.secondary.main,
          },
        }}
      >
        {children}
      </Box>
    </ThemeProvider>
  )
}
