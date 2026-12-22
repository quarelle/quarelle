import type {
  CalendarRoleProps,
  SelectRoleProps,
  TimeFieldRoleProps,
} from '../../../engine/src/values/fieldRoles'
import {
  FieldContext,
  type FieldRoleProps,
} from '../../../../ui/field/src/control/FieldContext'
import {
  AlertContext,
  type AlertRoleProps,
} from '../../../../ui/alert/src/AlertContext'
import type { UiRoleComponent } from '../../../../ui/roles/src/roleTypes'

interface UiSkeletonGeometry {
  width?: number | string
  height?: number | string
  radius?: number | string
}

import type { TextAreaRoleProps } from '../../../../ui/field/src/text/textProps'
import type { NavigationItemRoleProps } from '../../../../ui/popup/src/levels/navigationItemProps'
import {
  createContext,
  useContext,
  type ComponentPropsWithRef,
  type ComponentType,
  type Context,
  type PropsWithChildren,
  type Ref,
  type ReactNode,
} from 'react'
import type { ListItemRoleProps } from '../../../../ui/list-item/src/ListItem'
import type { BubbleProps } from '../../../../ui/bubble/src/bubbleProps'
import { BubbleContext } from '../../../../ui/bubble/src/BubbleContext'
import { TooltipContext } from '../../../../ui/tooltip/src/TooltipContext'
import type { QuestionProps } from './Question/Question.types'
import type { StatusIconProps } from './StatusIcon/StatusIcon.types'
import type { CellIssueProps } from './CellIssue/CellIssue.types'
import type { CheckboxRoleProps } from '../../../../ui/checkbox/src/checkboxProps'
import type { IconButton } from '../../../../ui/icon-button/src'
import type { Button } from '../../../../ui/button/src'
import type { SkeletonProps } from '../../../../ui/skeleton/src/skeletonProps'
import { ButtonContext } from '../../../../ui/button/src/ButtonContext'
import { CheckboxContext } from '../../../../ui/checkbox/src/CheckboxContext'
import { TextAreaContext } from '../../../../ui/field/src/text-area/TextAreaContext'
import { NavigationItemContext } from '../../../../ui/popup/src/levels/NavigationItemContext'
import { MenuSurfaceContext } from '../../../../ui/popup/src/menu/MenuSurfaceContext'
import { MenuGroupLabelContext } from '../../../../ui/popup/src/menu/MenuGroupLabelContext'
import {
  MenuItemContentContext,
  type MenuItemContentProps,
} from '../../../../ui/popup/src/menu/MenuItemContentContext'
import { PopoverSurfaceContext } from '../../../../ui/popup/src/popover/PopoverSurfaceContext'
import { IconButtonContext } from '../../../../ui/icon-button/src/IconButtonContext'
import { SkeletonContext } from '../../../../ui/skeleton/src/SkeletonContext'
import {
  EmptyStateContext,
  type EmptyStateRoleProps,
} from '../../../../ui/stub/src/EmptyStateContext'
import {
  LoadMoreErrorContentContext,
  type LoadMoreErrorContentProps,
} from '../../../../ui/stub/src/LoadMoreErrorContentContext'
import type { SwitchRoleProps } from '../../../../ui/switch/src/switchProps'

type LookupChoice = { value: string; label: string; disabled?: boolean }

/** Replaceable presentation roles. Components receive the same target bindings as the built-in control. */
export interface UiRoleProps {
  /** Confirmation of a pending action. Submit either answer once and restore focus when closing a modal. */
  Question: QuestionProps
  /** Tooltip surface for controls and clipped text. Forward the ref, DOM attributes and pointer handlers to its root and render children. */
  Tooltip: ComponentPropsWithRef<'div'>
  Checkbox: CheckboxRoleProps
  IconButton: ComponentPropsWithRef<typeof IconButton> & {
    /** An action in this menu is running. The trigger remains available for cancellation. */
    'data-action-running'?: boolean
  }
  /** Presentation of toolbar commands. Defaults to the table's IconButton adapter. */
  ToolbarButton: UiRoleProps['IconButton']
  Button: ComponentPropsWithRef<typeof Button>
  Switch: SwitchRoleProps
  /** Banner presentation. Assign titleId to the visible heading and render the supplied actions. */
  Alert: AlertRoleProps
  /** Count or dot. Forward the placement attributes and ref to the outer span. */
  Bubble: BubbleProps & { ref?: Ref<HTMLSpanElement> }
  /** Focusable status indicator named by its reason. */
  StatusIcon: StatusIconProps
  /** Cell issue trigger and presentation of its reason, details and commands. */
  CellIssue: CellIssueProps
  /** Loading placeholder. Forward dimensions, class and style to its root. */
  Skeleton: SkeletonProps
  /** Refresh indicator, mounted for the grid's timed display interval. Use the label as its accessible name. */
  LinearProgress: { label: string }
  /** Display a status count. Render children as the label to preserve adaptive text and screen reader semantics. */
  StatusBarCount: { full: string; short: string; children: ReactNode }
  /** Contents of a failed page in a list or grid. Forward retryProps and both handlers to the retry button. */
  LoadMoreErrorContent: LoadMoreErrorContentProps
  /** Replace the complete record, including accessible actions and focus targets. */
  ListItem: ListItemRoleProps
  /** Replace the complete navigation row, including focus and accessibility. */
  NavigationItem: NavigationItemRoleProps
  /** Non-interactive result for empty country, column and shortcut searches. */
  EmptyState: EmptyStateRoleProps
  /** Forward all bindings, children and ref to a single div. */
  PopoverSurface: ComponentPropsWithRef<'div'>
  /** Single-line grid searches, filter conditions and page numbers. Forward native props and ref to the input. */
  Field: FieldRoleProps
  /** Complete single-choice control for numeric page sizes and string filter operators. */
  Select: SelectRoleProps
  /** Inline calendar for date editors and filters. Report a day, even for ranges. */
  Calendar: CalendarRoleProps
  /** Local clock in a date-time editor or filter. Each endpoint has its own field. */
  TimeField: TimeFieldRoleProps
  /** Search and list in the built-in lookup editor. Return opaque keys unchanged. */
  Combobox: {
    /** Accessible name of the search input. */
    label: string
    /** Current search text. Report only user edits, never a selection or blur reset. */
    query: string
    onQueryChange: (query: string) => void
    /** Already filtered. Virtualize in the adapter if needed. */
    options: readonly LookupChoice[]
    status: 'loading' | 'ready' | 'error'
    loadingLabel: string
    emptyLabel: string
    /** Controlled dropdown. Mount its surface in this grid's portal. */
    open: boolean
    onOpenChange: (open: boolean) => void
    portalContainer: HTMLElement
    /** Focus the search input on entry and retry. */
    ref?: Ref<{ focus(): void }>
  } & (
    | {
        multiple: false
        value: LookupChoice | null
        onValueChange: (key: string) => void
      }
    | {
        multiple: true
        value: readonly LookupChoice[]
        onValueChange: (keys: readonly string[]) => void
      }
  )
  /** Multiline editor in TextAreaPopover. Forward the ref and editing handlers to the textarea. */
  TextArea: TextAreaRoleProps
  /** Forward all bindings, children and ref to a single div. */
  MenuSurface: ComponentPropsWithRef<'div'>
  /** Non-interactive content inside the menu group's accessible label. */
  MenuGroupLabel: PropsWithChildren
  MenuItemContent: MenuItemContentProps
}
type SkeletonRole = 'Checkbox' | 'IconButton'

/** Per-grid component overrides. Omitted roles use their fallback components. */
export type UiComponents = {
  [K in keyof UiRoleProps]?: K extends
    | 'MenuSurface'
    | 'PopoverSurface'
    | 'TextArea'
    | 'Field'
    | 'Select'
    | 'Calendar'
    | 'TimeField'
    | 'Combobox'
    ? ComponentType<UiRoleProps[K]> & { skeleton?: never }
    : K extends SkeletonRole
      ? UiRoleComponent<UiRoleProps[K]> & { skeleton?: UiSkeletonGeometry }
      : UiRoleComponent<UiRoleProps[K]>
}
type RoleContexts = { [K in keyof UiRoleProps]: Context<UiComponents[K]> }
const roles: RoleContexts = {
  Question: createContext<UiComponents['Question']>(undefined),
  Tooltip: TooltipContext,
  Checkbox: CheckboxContext,
  IconButton: IconButtonContext,
  ToolbarButton: createContext<UiComponents['ToolbarButton']>(undefined),
  Button: ButtonContext,
  Switch: createContext<UiComponents['Switch']>(undefined),
  Alert: AlertContext,
  Bubble: BubbleContext,
  StatusIcon: createContext<UiComponents['StatusIcon']>(undefined),
  CellIssue: createContext<UiComponents['CellIssue']>(undefined),
  Skeleton: SkeletonContext,
  LinearProgress: createContext<UiComponents['LinearProgress']>(undefined),
  StatusBarCount: createContext<UiComponents['StatusBarCount']>(undefined),
  LoadMoreErrorContent: LoadMoreErrorContentContext,
  EmptyState: EmptyStateContext,
  NavigationItem: NavigationItemContext,
  ListItem: createContext<UiComponents['ListItem']>(undefined),
  Calendar: createContext<UiComponents['Calendar']>(undefined),
  TimeField: createContext<UiComponents['TimeField']>(undefined),
  Combobox: createContext<UiComponents['Combobox']>(undefined),
  Select: createContext<UiComponents['Select']>(undefined),
  Field: FieldContext,
  TextArea: TextAreaContext,
  PopoverSurface: PopoverSurfaceContext,
  MenuSurface: MenuSurfaceContext,
  MenuGroupLabel: MenuGroupLabelContext,
  MenuItemContent: MenuItemContentContext,
}

/** Placeholder geometry of the role's adapter in the current grid, if it declares one. */
export function useUiRoleSkeleton<K extends SkeletonRole>(
  key: K,
): UiSkeletonGeometry | undefined {
  return useContext<UiComponents[K]>(roles[key])?.skeleton
}

/** Resolve one role in the current grid, including its React portals. */
export function useOptionalUiComponent<K extends keyof UiRoleProps>(key: K) {
  const adapter = useContext<UiComponents[K]>(roles[key])
  return adapter as ComponentType<UiRoleProps[K]> | undefined
}

/** Resolve a role in the nearest grid, including its React portals. Use the supplied fallback when the role is absent. */
export function useUiComponent<K extends keyof UiRoleProps>(
  key: K,
  fallback: ComponentType<UiRoleProps[K]>,
): ComponentType<UiRoleProps[K]> {
  return useOptionalUiComponent(key) ?? fallback
}

// Preload runs outside React. Keep the override local to this grid, including
// two grids rendering the same table with different adapters.
const customCalendar = Symbol('customCalendar')

export function useHeaderActionContext<T extends object>(context: T): T {
  const calendar = useOptionalUiComponent('Calendar')
  return calendar ? { ...context, [customCalendar]: true } : context
}

export function hasCustomCalendar(context: object) {
  return customCalendar in context
}

export function UiComponentsProvider({
  components,
  children,
}: PropsWithChildren<{ components?: UiComponents }>) {
  return (
    <roles.Field.Provider value={components?.Field}>
      <roles.Checkbox.Provider value={components?.Checkbox}>
        <roles.IconButton.Provider value={components?.IconButton}>
          <roles.Button.Provider value={components?.Button}>
            <roles.Switch.Provider value={components?.Switch}>
              <roles.NavigationItem.Provider value={components?.NavigationItem}>
                <roles.ListItem.Provider value={components?.ListItem}>
                  <roles.MenuSurface.Provider value={components?.MenuSurface}>
                    <roles.MenuGroupLabel.Provider
                      value={components?.MenuGroupLabel}
                    >
                      <roles.MenuItemContent.Provider
                        value={components?.MenuItemContent}
                      >
                        <roles.LoadMoreErrorContent.Provider
                          value={components?.LoadMoreErrorContent}
                        >
                          <roles.StatusBarCount.Provider
                            value={components?.StatusBarCount}
                          >
                            <roles.LinearProgress.Provider
                              value={components?.LinearProgress}
                            >
                              <roles.Skeleton.Provider
                                value={components?.Skeleton}
                              >
                                <roles.CellIssue.Provider
                                  value={components?.CellIssue}
                                >
                                  <roles.StatusIcon.Provider
                                    value={components?.StatusIcon}
                                  >
                                    <roles.Bubble.Provider
                                      value={components?.Bubble}
                                    >
                                      <roles.Alert.Provider
                                        value={components?.Alert}
                                      >
                                        <roles.Tooltip.Provider
                                          value={components?.Tooltip}
                                        >
                                          <roles.Question.Provider
                                            value={components?.Question}
                                          >
                                            <roles.ToolbarButton.Provider
                                              value={
                                                components?.ToolbarButton ??
                                                components?.IconButton
                                              }
                                            >
                                              <roles.EmptyState.Provider
                                                value={components?.EmptyState}
                                              >
                                                <roles.TextArea.Provider
                                                  value={components?.TextArea}
                                                >
                                                  <roles.Combobox.Provider
                                                    value={components?.Combobox}
                                                  >
                                                    <roles.Select.Provider
                                                      value={components?.Select}
                                                    >
                                                      <roles.PopoverSurface.Provider
                                                        value={
                                                          components?.PopoverSurface
                                                        }
                                                      >
                                                        <roles.Calendar.Provider
                                                          value={
                                                            components?.Calendar
                                                          }
                                                        >
                                                          <roles.TimeField.Provider
                                                            value={
                                                              components?.TimeField
                                                            }
                                                          >
                                                            {children}
                                                          </roles.TimeField.Provider>
                                                        </roles.Calendar.Provider>
                                                      </roles.PopoverSurface.Provider>
                                                    </roles.Select.Provider>
                                                  </roles.Combobox.Provider>
                                                </roles.TextArea.Provider>
                                              </roles.EmptyState.Provider>
                                            </roles.ToolbarButton.Provider>
                                          </roles.Question.Provider>
                                        </roles.Tooltip.Provider>
                                      </roles.Alert.Provider>
                                    </roles.Bubble.Provider>
                                  </roles.StatusIcon.Provider>
                                </roles.CellIssue.Provider>
                              </roles.Skeleton.Provider>
                            </roles.LinearProgress.Provider>
                          </roles.StatusBarCount.Provider>
                        </roles.LoadMoreErrorContent.Provider>
                      </roles.MenuItemContent.Provider>
                    </roles.MenuGroupLabel.Provider>
                  </roles.MenuSurface.Provider>
                </roles.ListItem.Provider>
              </roles.NavigationItem.Provider>
            </roles.Switch.Provider>
          </roles.Button.Provider>
        </roles.IconButton.Provider>
      </roles.Checkbox.Provider>
    </roles.Field.Provider>
  )
}
