/** Подписи `options` (ADR 0182, §8): ключи словаря таблицы `options.<ключ>`. */
import { defineLabels } from '../../../grid/engine/src/localization'

export interface OptionsLabels {
  /** Button that clears the quick search */
  clearSearch: string
}

export const optionsLabels = defineLabels<OptionsLabels>()(
  'options',
  {
    clearSearch: 'Clear search',
  },
  {},
)

declare module '../../../grid/labels/src/pluginLabels' {
  interface PluginLabels {
    options: typeof optionsLabels
  }
}
