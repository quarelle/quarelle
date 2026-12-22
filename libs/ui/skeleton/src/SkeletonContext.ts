import { createContext, type ComponentType } from 'react'
import type { SkeletonProps } from './skeletonProps'

export const SkeletonContext = createContext<
  ComponentType<SkeletonProps> | undefined
>(undefined)
