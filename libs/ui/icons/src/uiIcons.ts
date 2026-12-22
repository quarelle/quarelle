import { createContext, useContext } from 'react'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Clock,
  Info,
  Lock,
  Minus,
  RotateCw,
  Search,
  TriangleAlert,
  X,
} from 'lucide-react'

import type { IconComponent } from '../../../runtime/icons/src/iconComponent'
export type { IconComponent } from '../../../runtime/icons/src/iconComponent'

// Infer the keys, but keep vendor-specific component types out of declarations.
export const defineIcons = <Name extends string>(
  icons: Record<Name, IconComponent>,
) => icons

export const UI_ICONS = defineIcons({
  checkboxChecked: Check,
  checkboxIndeterminate: Minus,
  search: Search,
  clear: X,
  previousMonth: ChevronLeft,
  nextMonth: ChevronRight,
  chooseTime: Clock,
  actionFailed: CircleAlert,
  loadMoreFailed: CircleAlert,
  retry: RotateCw,
  loadFailed: CircleAlert,
  alertSuccess: CircleCheck,
  alertNeutral: Info,
  alertWarning: TriangleAlert,
  actionBlocked: Lock,
  submenu: ChevronRight,
  menuBack: ChevronLeft,
})

type UiIcons = Record<keyof typeof UI_ICONS, IconComponent> & {
  // The built-in illustrations are loaded only by components displaying them.
  emptyState?: IconComponent
  loadErrorState?: IconComponent
}

export const UiIconsContext = createContext<UiIcons>(UI_ICONS)
export const useUiIcons = () => useContext(UiIconsContext)
