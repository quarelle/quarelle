import type { StubsOverride } from '../../engine/src/stubs'
import type { ShortcutSection } from '../../engine/src/input/keyboardShortcut'
import type { ComponentType, CSSProperties } from 'react'

import type {
  ExactLabelDictionary,
  LabelDictionary,
} from '../../engine/src/localization'
import type {
  ToolbarComponentProps,
  StatusBarComponentProps,
} from '../../engine/src/assembly/createSlots'
import type { GridThemeTokens } from './theme/themeTokens'
import type { ColorMode, ContrastMode } from './theme'
import type { PortalContainer } from '../../../ui/theme/src/portalContainer'
import type { UiComponents } from './controls/components'
import type { GridIcons } from './icons'
import type { PluginDiagnostic } from '../../engine/src/extensions/pluginDiagnostics'

/**
 * The table from `useCreateTable` (ADR 0091): typed by shape, without TanStack parameters — a
 * table with specific plugins and data isn't assignable to `Table<any, any>`.
 */
export interface GridTableInstance {
  getPluginDiagnostics: () => PluginDiagnostic[]
}

/** Current grid shortcuts and the persistent focus target for a product-owned help dialog. */
export interface KeyboardShortcutsRequest {
  returnFocusTo: HTMLElement
  title: string
  /** Localized separator between alternative bindings. */
  or: string
  /** Formats the number of additional bindings in the current locale. */
  moreBindings: (count: number) => string
  shortcuts: readonly {
    section: ShortcutSection
    label: string
    text: string
    /** Individual bindings formatted for the grid's platform. */
    bindings: readonly string[]
    aria: string
  }[]
}

export interface DataGridProps<D extends LabelDictionary = LabelDictionary> {
  /** The table instance returned by useCreateTable. */
  table: GridTableInstance
  /**
   * Theme (ADR 0090): 'auto' follows `.dark` on an ancestor, 'light' and 'dark' are fixed.
   * @default 'auto'
   */
  colorMode?: ColorMode
  /**
   * Increased contrast (ADR 0088): 'auto' follows the system setting prefers-contrast: more,
   * 'more' — always, 'standard' — never.
   * @default 'auto'
   */
  contrast?: ContrastMode
  /** Overrides the table's icons. */
  icons?: Partial<GridIcons>
  /** Component adapters scoped to this grid and its portals. */
  components?: UiComponents
  /** Replace the automatic toolbar layout. Receives the current table. Hidden when enableToolbar is false. */
  toolbar?: ComponentType<ToolbarComponentProps>
  /** Replace the automatic status bar layout. Receives the current table. Hidden when enableStatusBar is false. */
  statusBar?: ComponentType<StatusBarComponentProps>
  /** Open product shortcut help instead of the built-in sheet. Restore focus when it closes. */
  onOpenShortcuts?: (request: KeyboardShortcutsRequest) => void
  /** Mount floating controls in this element or ref inside the app theme and outside the scroll area. */
  portalContainer?: PortalContainer
  /**
   * Table labels: a template string with `{name}` or a function; word forms use
   * `<key>_<form>` keys (ADR 0132).
   */
  localization?: ExactLabelDictionary<D>
  /**
   * number — height in px; string — in percent (50%, 100%); auto — a flexbox container with
   * flex: 1.
   */
  height?: number | string | 'auto'
  /** number — max height in px; string — in percent. */
  maxHeight?: number | string
  /**
   * Custom empty-table stubs by reason (ADR 0123): `noData`, `noColumns`, `columnsHidden`,
   * `filtered`, `loadError` and plugin reasons — a node or a function of `{ action, error }`.
   * The grid decides which stub to show.
   */
  stubs?: StubsOverride
  /** Extra CSS class on the grid wrapper (the one with `.data-grid-theme`). */
  className?: string
  /** Theme classes applied to this grid and its floating controls. Use className for layout. */
  themeClassName?: string
  /** Wrapper styles. Only theme token overrides also apply to built-in portals. */
  style?: CSSProperties & GridThemeTokens
}
