import { createContext, type PropsWithChildren, type ReactNode } from 'react'
import type { UiRoleComponent } from '../../../roles/src/roleTypes'

/** Presentation inside the menu item. The owner handles selection and focus.
 * @inline
 */
export type MenuItemContentProps = PropsWithChildren<{
  kind?: 'command' | 'checkbox' | 'radio'
  checked?: boolean
  disabled?: boolean
  icon?: ReactNode
  label?: ReactNode
  hint?: ReactNode
  caption?: ReactNode
  end?: ReactNode
}>

export const MenuItemContentContext = createContext<
  UiRoleComponent<MenuItemContentProps> | undefined
>(undefined)
