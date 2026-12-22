import type { ComponentType, Ref } from 'react'

/**
 * Props an adapter receives: the role's props with a ref to the adapter's own focus element
 * (an `input`, a `button`), so `forwardRef<HTMLInputElement, CheckboxProps>` needs no cast.
 */
export type UiAdapterProps<
  P,
  Target extends HTMLElement = HTMLElement,
> = P extends unknown ? Omit<P, 'ref'> & { ref?: Ref<Target> } : never
export type UiRoleComponent<P> =
  | ComponentType<UiAdapterProps<P>>
  | ComponentType<UiAdapterProps<P, HTMLButtonElement>>
  | ComponentType<UiAdapterProps<P, HTMLInputElement>>
