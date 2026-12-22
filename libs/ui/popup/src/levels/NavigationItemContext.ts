import { createContext } from 'react'
import type { UiRoleComponent } from '../../../roles/src/roleTypes'
import type { NavigationItemRoleProps } from './navigationItemProps'

export const NavigationItemContext = createContext<
  UiRoleComponent<NavigationItemRoleProps> | undefined
>(undefined)
