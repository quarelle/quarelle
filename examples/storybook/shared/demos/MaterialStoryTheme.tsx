import type { CSSProperties, PropsWithChildren } from 'react'
import { createTheme, ThemeProvider } from '@mui/material/styles'
import GlobalStyles from '@mui/material/GlobalStyles'
import useMediaQuery from '@mui/material/useMediaQuery'

function materialTheme(mode: 'light' | 'dark') {
  const theme = createTheme({
    palette: { mode },
    components: {
      MuiInputBase: {
        styleOverrides: {
          root: {
            variants: [
              {
                props: { size: 'small' },
                style: ({ theme }) => ({
                  fontSize: theme.typography.body2.fontSize,
                }),
              },
            ],
          },
        },
      },
    },
  })
  const { palette } = theme
  const grid: CSSProperties & Partial<Record<`--qrl-${string}`, string>> = {
    '--qrl-sys-bg': palette.background.default,
    '--qrl-sys-surface': palette.background.paper,
    '--qrl-sys-elevated': palette.background.paper,
    '--qrl-sys-stripe': palette.background.paper,
    '--qrl-sys-muted':
      'color-mix(in srgb, var(--qrl-sys-fg) ' +
      palette.action.hoverOpacity * 100 +
      '%, var(--qrl-sys-surface))',
    '--qrl-sys-fg': palette.text.primary,
    '--qrl-sys-border': palette.divider,
    '--qrl-sys-accent': palette.primary.main,
    '--qrl-sys-accent-fg': palette.primary.contrastText,
    '--qrl-sys-ring': palette.primary.main,
    '--qrl-comp-cell-divider-color': palette.divider,
    '--qrl-comp-popup-title-font-size': '0.875rem',
    '--qrl-sys-font-family': theme.typography.fontFamily,
  }
  return { theme, grid }
}
const themes = { light: materialTheme('light'), dark: materialTheme('dark') }
export function MaterialStoryTheme({
  mode = 'system',
  applyPalette = true,
  children,
}: PropsWithChildren<{
  mode?: 'light' | 'dark' | 'system'
  applyPalette?: boolean
}>) {
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)')
  const { theme, grid } =
    themes[
      (mode === 'system' ? systemDark : mode === 'dark') ? 'dark' : 'light'
    ]
  return (
    <ThemeProvider theme={theme}>
      {applyPalette && (
        <GlobalStyles
          styles={{
            '.data-grid-theme:is([data-qrl-grid],[role="dialog"],[role="menu"],[role="tooltip"])':
              grid,
          }}
        />
      )}
      {children}
    </ThemeProvider>
  )
}
