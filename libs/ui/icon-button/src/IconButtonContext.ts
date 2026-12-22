import { createContext, type ComponentPropsWithRef } from 'react'
import type { UiRoleComponent } from '../../roles/src/roleTypes'
import type { IconButton } from './IconButton'

export const IconButtonContext = createContext<
  UiRoleComponent<ComponentPropsWithRef<typeof IconButton>> | undefined
>(undefined)
