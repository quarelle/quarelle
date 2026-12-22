import { createContext, type ComponentType, type Ref } from 'react'
import type { FieldProps } from './fieldProps'

export type FieldRoleProps = Omit<FieldProps, 'render'> & {
  /** Forward to the native input for focus and selection. */
  ref?: Ref<HTMLInputElement>
}

export const FieldContext = createContext<
  ComponentType<FieldRoleProps> | undefined
>(undefined)
