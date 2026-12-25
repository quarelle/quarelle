export { DEFAULT_LABELS, type GridLabels } from './labels'
export {
  DEFAULT_LOCALE,
  ENGLISH_LABELS,
  LABEL_PARAMS,
  PLURAL_FORMS,
  formatTemplate,
  labelSourceOf,
  resolveLabels,
  type ExactLabelDictionary,
  type LabelDictionary,
} from './resolveLabels'
export {
  defineLabels,
  labelSetKeys,
  unknownLabelKeys,
  unknownTableLabelKeys,
  type LabelSet,
  type PluginLabels,
} from './pluginLabels'

// The full-text button is available even when no context-menu plugin is installed.
export const fullTextLabel = {
  en: 'Show full text',
  ru: 'Показать полностью',
} as const
