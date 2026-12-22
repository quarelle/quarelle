import { createContext, type Ref } from 'react'
import type { UiRoleComponent } from '../../roles/src/roleTypes'
import type { BubbleProps } from './bubbleProps'

type BubbleRoleProps = BubbleProps & { ref?: Ref<HTMLSpanElement> }
export const BubbleContext = createContext<
  UiRoleComponent<BubbleRoleProps> | undefined
>(undefined)
