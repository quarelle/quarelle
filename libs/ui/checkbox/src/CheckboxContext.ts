import { createContext } from 'react'
import type { UiRoleComponent } from '../../roles/src/roleTypes'
import type { CheckboxRoleProps } from './checkboxProps'

export const CheckboxContext = createContext<
  UiRoleComponent<CheckboxRoleProps> | undefined
>(undefined)
