import { definePlugin } from '../../../../grid/engine/src/extensions/definePlugin'
import { neverInert } from '../../../../grid/engine/src/extensions/pluginDiagnostics'

/** Options for the built-in renderer of custom action menus. */
export interface ActionMenusOptions {
  /** Disable the renderer supplied by this plugin. */
  enabled?: boolean
}

export const actionMenus = definePlugin<ActionMenusOptions>()({
  id: 'actionMenus',
  features: {},
  diagnose: neverInert,
})
