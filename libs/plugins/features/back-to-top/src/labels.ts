/** Подписи `backToTop` (ADR 0182, §8): ключи словаря таблицы `backToTop.<ключ>`. */
import { defineLabels } from '../../../../grid/engine/src/localization'

export interface BackToTopLabels {
  /** "Back to top" button in the status bar: tooltip and accessible name */
  backToTop: string
  /** "To first column" button in the status bar */
  backToStart: string
}

export const backToTopLabels = defineLabels<BackToTopLabels>()(
  'backToTop',
  {
    backToTop: 'Back to top',
    backToStart: 'Back to first column',
  },
  {},
)

declare module '../../../../grid/labels/src/pluginLabels' {
  interface PluginLabels {
    backToTop: typeof backToTopLabels
  }
}
