import type { SlotAction } from './types'
import type { KebabState } from './useKebabState'
import type { LoggerHost } from '../../../../../runtime/diagnostics/src/logger'
import type { preloadable } from '../../../../../runtime/react/src/preloadable'

interface MenuTriggerProps {
  context: { table: LoggerHost; header?: unknown }
  variant?: 'cell' | 'row'
  open: boolean
  onOpenChange: (open: boolean) => void
}

export interface ActionMenuProps extends MenuTriggerProps {
  actions: SlotAction[]
  /** Сессия проверок, ждущие и упавшие действия (ADR 0078). */
  kebab: KebabState
}

export interface ActionInlineMenuProps extends MenuTriggerProps {
  action: SlotAction
}

/** Контракт слота ActionMenus. Реализацию и границу загрузки поставляет плагин. */
export interface MenuViews {
  collapsed: ReturnType<typeof preloadable<ActionMenuProps>>
  inline: ReturnType<typeof preloadable<ActionInlineMenuProps>>
}
export type MenuViewProvider = () => MenuViews
