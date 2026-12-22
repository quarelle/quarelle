import { attachPluginViews } from '../../../grid/engine/src/extensions/pluginViews'
import type { ToolbarComponentProps } from '../../../grid/engine/src/assembly/createSlots'
import type { ComponentType } from 'react'

/** These views are available even when automatic placement is disabled. */
export function withPanelControls<Options, Entry extends { id: string }>(
  factory: (options?: Options) => Entry,
  controls: Readonly<Record<string, ComponentType<ToolbarComponentProps>>>,
) {
  return (options?: Options): Entry => {
    const entry = factory(options)
    attachPluginViews(entry, controls)
    return entry
  }
}
