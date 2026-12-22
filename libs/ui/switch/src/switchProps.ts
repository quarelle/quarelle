import type { RefAttributes } from 'react'
import type {
  ChoiceChangeDetails,
  ChoiceRootProps,
  ChoiceState,
} from '../../selection/src/choiceProps'

export type SwitchProps = Omit<ChoiceRootProps, 'onChange'> & {
  checked?: boolean
  defaultChecked?: boolean
  className?: string | ((state: ChoiceState) => string | undefined)
  name?: string
  form?: string
  value?: string
  uncheckedValue?: string
  /** Call details.cancel() before returning to reject the change. */
  onCheckedChange?: (checked: boolean, details: ChoiceChangeDetails) => void
}

export type SwitchRoleProps = SwitchProps & RefAttributes<HTMLElement>
