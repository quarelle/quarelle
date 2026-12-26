import { ReactNode, createContext, useContext, useMemo } from 'react'

import {
  Check,
  MoreVertical,
  SlidersHorizontal,
  Info,
  EyeOff,
} from 'lucide-react'
import type { IconReference } from '../../../engine/src/iconReference'

import {
  EmptyStateIllustration,
  LoadErrorIllustration,
} from '../../../../ui/icons/src/EmptyStateIllustration'

import {
  defineIcons,
  UI_ICONS,
  UiIconsContext,
  type IconComponent,
} from '../../../../ui/icons/src/uiIcons'
export type { IconComponent } from '../../../../ui/icons/src/uiIcons'

/**
 * The table's icon set. Any of them can be overridden through the DataGrid `icons` prop.
 */
export interface GridIcons {
  /** Row and column drag indicator */
  drag: IconComponent
  /** No sorting set */
  sort: IconComponent
  /** Ascending sort */
  sortAsc: IconComponent
  /** Descending sort */
  sortDesc: IconComponent
  /** Pin a column */
  pin: IconComponent
  /** A pinned column (the same as `pin` by default) */
  pinned: IconComponent
  /** Grouping */
  group: IconComponent
  /** A grouped column (the same as `group` by default) */
  grouped: IconComponent
  /** Column summary — the function of the total and group values */
  summary: IconComponent
  /** Expand rows */
  expand: IconComponent
  /** An expanded row: by default the same chevron, rotated; a custom icon isn't rotated */
  expanded: IconComponent
  /** Expand all rows — the button in the expand column header: a double chevron */
  expandAll: IconComponent
  /** Collapse all rows: by default the same chevron, rotated; a custom icon isn't rotated */
  collapseAll: IconComponent
  /** Checkbox — checked */
  checkboxChecked: IconComponent
  /** Checkbox — indeterminate */
  checkboxIndeterminate: IconComponent
  /** Header actions kebab button */
  menu: IconComponent
  /** Edit a cell */
  edit: IconComponent
  /** Columns menu button in the toolbar */
  columns: IconComponent
  /** "View settings" button in the toolbar */
  viewSettings: IconComponent
  /** Opens the list of active status bar indicators. */
  statusSummary: IconComponent
  /** "Export" button in the toolbar */
  download: IconComponent
  /** Filter button in the header (`columnFiltering`) */
  filter: IconComponent
  /** Filter button when the column filter is active (the same as `filter` by default) */
  filterActive: IconComponent
  /** Quick search field in the toolbar (`quickSearch`) */
  search: IconComponent
  /** Clear a field and remove a filter in the summary */
  clear: IconComponent
  /** Search field hint: which columns are searched */
  info: IconComponent
  /** The "Hide column" item in the header kebab */
  hideColumn: IconComponent
  /** A hidden column in the "Columns" menu: remove its sort, filter and grouping */
  clearColumnTransforms: IconComponent
  /** Pagination buttons: first / previous / next / last page */
  firstPage: IconComponent
  previousPage: IconComponent
  nextPage: IconComponent
  lastPage: IconComponent
  /** Month paging in the date filter calendar */
  previousMonth: IconComponent
  nextMonth: IconComponent
  /** Button with the hour and minute list next to the time field */
  chooseTime: IconComponent
  /** A menu item whose action was rejected */
  actionFailed: IconComponent
  /** The "Paste" answer to the question before pasting; "Don't paste" uses `clear` */
  pasteConfirm: IconComponent
  /** Error indicator for a failed popup entry action. */
  loadMoreFailed: IconComponent
  /** Retry action in error states. */
  retry: IconComponent
  /** Illustration of empty-table stubs */
  emptyState: IconComponent
  /** Initial load failure. Falls back to a custom emptyState if supplied. */
  loadErrorState?: IconComponent
  /** Load error banner */
  loadFailed: IconComponent
  /** An `Alert` in the success tone without its own icon */
  alertSuccess: IconComponent
  /** An `Alert` in the neutral tone without its own icon */
  alertNeutral: IconComponent
  /** Warning symbol for Alert. */
  alertWarning?: IconComponent
  /** "Back to top" button in the status bar */
  backToTop: IconComponent
  /** Failure log button in the toolbar */
  failureLog: IconComponent
  /** Illustration of an empty failure log */
  failureLogEmpty: IconComponent
  /** Unsaved-changes panel button in the toolbar */
  unsavedChanges: IconComponent
  /** "Apply" of a draft in the panel */
  draftApply: IconComponent
  /** "Discard" of a draft in the panel */
  draftDiscard: IconComponent
  /** Illustration of an empty unsaved-changes panel */
  unsavedChangesEmpty: IconComponent
  /** "Undo" in the toolbar and menu */
  undo: IconComponent
  /** "Redo" in the toolbar and menu */
  redo: IconComponent
  /** Edit history button in the toolbar */
  editHistory: IconComponent
  /** Illustration of an empty edit history */
  editHistoryEmpty: IconComponent
  /** "To first column" button in the status bar */
  backToStart: IconComponent
  /** A menu item disabled with a reason */
  actionBlocked: IconComponent
  /** A section menu item and the section's "back" row */
  submenu: IconComponent
  menuBack: IconComponent
  /** Autofit width to content: one column and all columns */
  autosizeColumn: IconComponent
  autosizeAllColumns: IconComponent
  /** Export panel axis options: rows and columns */
  exportRowsAll: IconComponent
  exportRowsView: IconComponent
  exportRowsPage: IconComponent
  exportRowsSelected: IconComponent
  exportColumnsVisible: IconComponent
  exportColumnsAll: IconComponent
}

export const DEFAULT_ICONS = defineIcons({
  ...UI_ICONS,
  menu: MoreVertical,
  viewSettings: SlidersHorizontal,
  info: Info,
  hideColumn: EyeOff,
  pasteConfirm: Check,
  emptyState: EmptyStateIllustration,
  loadErrorState: LoadErrorIllustration,
} satisfies Partial<GridIcons>)

type CoreIcons = Required<Pick<GridIcons, keyof typeof DEFAULT_ICONS>>
type Overrides = Partial<GridIcons>
const noOverrides: Overrides = {}
const IconsContext = createContext<{
  overrides: Overrides
  icons: CoreIcons & Overrides
}>({ overrides: noOverrides, icons: DEFAULT_ICONS })

/** Plugin components own their default glyphs. */
export const useIconOverrides = () => useContext(IconsContext).overrides
/** Core and UI defaults plus the current grid's overrides. */
export const useIcons = () => useContext(IconsContext).icons

export function useIconElement(
  reference?: IconReference,
  size?: number,
  decorative = false,
) {
  const { icons, overrides } = useContext(IconsContext)
  if (!reference) return
  const source = typeof reference === 'string' ? icons : overrides
  const key = typeof reference === 'string' ? reference : reference.key
  const icon = Object.prototype.hasOwnProperty.call(source, key)
    ? source[key as keyof GridIcons]
    : undefined
  const Icon =
    icon ?? (typeof reference === 'string' ? undefined : reference.fallback)
  return (
    Icon && (
      <Icon width={size} height={size} aria-hidden={decorative || undefined} />
    )
  )
}

export interface IconsProviderProps {
  icons?: Overrides
  children: ReactNode
}

export const IconsProvider = ({
  icons: overrides = noOverrides,
  children,
}: IconsProviderProps) => {
  const value = useMemo(
    () => ({
      overrides,
      icons: {
        ...DEFAULT_ICONS,
        ...overrides,
        loadErrorState:
          overrides.loadErrorState ??
          overrides.emptyState ??
          LoadErrorIllustration,
      },
    }),
    [overrides],
  )

  return (
    <IconsContext.Provider value={value}>
      <UiIconsContext.Provider value={value.icons}>
        {children}
      </UiIconsContext.Provider>
    </IconsContext.Provider>
  )
}
