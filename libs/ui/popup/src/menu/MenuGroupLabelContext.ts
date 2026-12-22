import { createContext, type PropsWithChildren } from 'react'
import type { UiRoleComponent } from '../../../roles/src/roleTypes'

export const MenuGroupLabelContext = createContext<
  UiRoleComponent<PropsWithChildren> | undefined
>(undefined)
