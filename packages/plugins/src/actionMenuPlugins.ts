import type { PluginEntry } from '../../../libs/grid/engine/src/extensions/pluginEntry'
import { actionMenuViews } from '../../../libs/plugins/action-menu/src/actionMenuViews'

/** Собираем представление на входе пакета, чтобы плагины не импортировали grid. */
export function withActionMenus<Options, Entry extends PluginEntry>(
  factory: (options?: Options) => Entry,
) {
  return (options?: Options): Entry => {
    const entry = factory(options)
    if (!entry.views?.MenuHost) {
      entry.views = { ...entry.views, ActionMenus: actionMenuViews }
    }
    return entry
  }
}
