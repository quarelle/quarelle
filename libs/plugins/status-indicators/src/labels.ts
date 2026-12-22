import { defineLabels } from '../../../grid/engine/src/localization'

export interface StatusIndicatorsLabels {
  hasHidden: string
}

export const statusIndicatorsLabels = defineLabels<StatusIndicatorsLabels>()(
  'statusIndicators',
  {
    hasHidden: 'Some are hidden',
  },
  {},
)

declare module '../../../grid/labels/src/pluginLabels' {
  interface PluginLabels {
    statusIndicators: typeof statusIndicatorsLabels
  }
}
