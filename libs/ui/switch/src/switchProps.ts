import type { RefAttributes } from 'react'
import type {
  ChoiceChangeDetails,
  ChoiceRootProps,
  ChoiceState,
} from '../../selection/src/choiceProps'

export type SwitchProps = Omit<ChoiceRootProps, 'onChange'> & {
  /** Switch ID. */
  id?: ChoiceRootProps['id']
  /** Accessible name. */
  'aria-label'?: ChoiceRootProps['aria-label']

  /** Current value when controlled by the application. */
  checked?: boolean
  /**
   * Initial uncontrolled state.
   *
   * @defaultValue `false`
   */
  defaultChecked?: boolean
  /** CSS class or a function of the current state. */
  className?: string | ((state: ChoiceState) => string | undefined)
  /** Field name submitted with the form. */
  name?: string
  /** ID of the associated form. */
  form?: string
  /**
   * Form value when switched on.
   *
   * @defaultValue `'on'`
   */
  value?: string
  /** Form value when switched off. */
  uncheckedValue?: string
  /** Receives (checked, details). Call details.cancel() before returning to reject the change. */
  onCheckedChange?: (checked: boolean, details: ChoiceChangeDetails) => void
}

export type SwitchRoleProps = SwitchProps & RefAttributes<HTMLElement>
