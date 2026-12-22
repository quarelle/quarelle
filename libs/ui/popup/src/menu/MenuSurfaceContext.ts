import {
  createContext,
  type ComponentType,
  type ComponentPropsWithRef,
} from 'react'

type Surface = ComponentType<ComponentPropsWithRef<'div'>>
export const MenuSurfaceContext = createContext<Surface | undefined>(undefined)
