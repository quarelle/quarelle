import { createContext, type ComponentType } from 'react'
import type { TextAreaRoleProps } from '../text/textProps'

type Editor = ComponentType<TextAreaRoleProps>
export const TextAreaContext = createContext<Editor | undefined>(undefined)
