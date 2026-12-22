import { createContext, type ComponentPropsWithRef } from 'react'
import type { UiRoleComponent } from '../../roles/src/roleTypes'
import type { Button } from './Button'

export const ButtonContext = createContext<
  UiRoleComponent<ComponentPropsWithRef<typeof Button>> | undefined
>(undefined)
