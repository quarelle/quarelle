import { createContext, type ComponentPropsWithRef } from 'react'
import type { UiRoleComponent } from '../../roles/src/roleTypes'

export const TooltipContext = createContext<
  UiRoleComponent<ComponentPropsWithRef<'div'>> | undefined
>(undefined)
