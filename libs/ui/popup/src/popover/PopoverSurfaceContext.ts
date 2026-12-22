import {
  createContext,
  type ComponentType,
  type ComponentPropsWithRef,
} from 'react'

type Surface = ComponentType<ComponentPropsWithRef<'div'>>
export const PopoverSurfaceContext = createContext<Surface | undefined>(
  undefined,
)
