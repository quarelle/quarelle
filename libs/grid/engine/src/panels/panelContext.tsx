import {
  createContext,
  useCallback,
  useContext,
  useState,
  type PropsWithChildren,
  type ComponentType,
} from 'react'
import type { ToolbarComponentProps } from '../assembly/createSlots'
import { PluginErrorBoundary } from '../extensions/pluginBoundary'
import { commonOptionsOf } from '../assembly/commonFeature'
import { usePluginView } from '../extensions/pluginViews'
import { useIsomorphicLayoutEffect } from '../../../../runtime/react/src/useIsomorphicLayoutEffect'

const TableContext = createContext<ToolbarComponentProps['table'] | null>(null)
// Built-in controls also run in standalone Base UI toolbars. Custom panels
// opt into roving focus only inside the grid's Toolbar root.
export const ToolbarBindingsContext = createContext(true)
export const useToolbarBindings = () => useContext(ToolbarBindingsContext)
export function usePanelTable() {
  const table = useContext(TableContext)
  if (!table)
    throw new Error(
      'Render grid controls inside a DataGrid toolbar or statusBar.',
    )
  return table
}
const PresenceContext = createContext<ReadonlyMap<string, number> | undefined>(
  undefined,
)
const RegisterContext = createContext<((plugin: string) => () => void) | null>(
  null,
)

// In a custom layout registration alone does not mean a plugin is visible.
export const useToolbarPresence = () => useContext(PresenceContext)

export function PanelProvider({
  table,
  children,
}: PropsWithChildren<ToolbarComponentProps>) {
  const [mounted, setMounted] = useState<ReadonlyMap<string, number>>(
    () => new Map(),
  )
  const register = useCallback((plugin: string) => {
    const change = (delta: number) =>
      setMounted(previous => {
        const next = new Map(previous)
        const count = (previous.get(plugin) ?? 0) + delta
        if (count) next.set(plugin, count)
        else next.delete(plugin)
        return next
      })
    change(1)
    return () => change(-1)
  }, [])
  return (
    <TableContext.Provider value={table}>
      <ToolbarBindingsContext.Provider value={false}>
        <RegisterContext.Provider value={register}>
          <PresenceContext.Provider value={mounted}>
            {children}
          </PresenceContext.Provider>
        </RegisterContext.Provider>
      </ToolbarBindingsContext.Provider>
    </TableContext.Provider>
  )
}

// Look up the active plugin presentation, never the default placement.
type Control = ComponentType<ToolbarComponentProps>
export function panelControl(
  role: string,
  plugin: string,
  alternative?: string,
) {
  function PanelControl() {
    const table = usePanelTable()
    const views = commonOptionsOf(table).pluginViews
    const Primary = usePluginView<Control>(views, plugin + '/' + role)
    const Other = usePluginView<Control>(
      alternative ? views : undefined,
      alternative + '/' + role,
    )
    const Component = Primary ?? Other
    const owner = Primary ? plugin : alternative
    const register = useContext(RegisterContext)
    useIsomorphicLayoutEffect(
      () => (Component && owner && register ? register(owner) : undefined),
      [Component, owner, register],
    )
    if (!Component || !owner) return null
    return (
      <PluginErrorBoundary key={owner} table={table} pluginId={owner}>
        {/* eslint-disable-next-line react-hooks/static-components -- ADR 0442: stable view from the active plugin, selected per table. */}
        <Component table={table} />
      </PluginErrorBoundary>
    )
  }
  PanelControl.displayName = role
  return PanelControl
}
