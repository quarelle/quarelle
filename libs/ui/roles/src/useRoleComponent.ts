import { useContext, type ComponentType, type Context } from 'react'
import type { UiRoleComponent } from './roleTypes'

/** Adapters own their focus target. Consumers pass the role's original ref (ADR 0243). */
export function useOptionalRoleComponent<P>(
  context: Context<UiRoleComponent<P> | undefined>,
) {
  return useContext(context) as ComponentType<P> | undefined
}

export function useRoleComponent<P>(
  context: Context<UiRoleComponent<P> | undefined>,
  fallback: ComponentType<P>,
) {
  return useOptionalRoleComponent<P>(context) ?? fallback
}
