import {
  createContext,
  useContext,
  type ComponentType,
  type PropsWithChildren,
  type RefObject,
} from 'react'

/** A portal mount in the app's theme scope, outside scrolling or clipping containers. */
export type PortalContainer = HTMLElement | RefObject<HTMLElement | null>

const ContainerContext = createContext<PortalContainer | undefined>(undefined)
/** Mount floating UI in a local theme region or shadow tree. Pass a host element or its ref as value. */
export const PortalContainerProvider = ContainerContext.Provider

/** Read the nearest UiPortalProvider host. Without one, the primitive chooses its default container. */
export const useUiPortalContainer = () => useContext(ContainerContext)

export function ThemePortal({
  primitive: Portal,
  children,
}: PropsWithChildren<{
  primitive: ComponentType<PropsWithChildren<{ container?: PortalContainer }>>
}>) {
  const container = useUiPortalContainer()
  return <Portal container={container}>{children}</Portal>
}
