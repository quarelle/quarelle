// Демо-кнопки тулбара для историй и тестов (ADR 0035): две подгруппы, чтобы были
// видны разделитель и порядок. Действия — no-op.
import { Download, Rows3, SlidersHorizontal } from 'lucide-react'

import type { PluginEntry } from '../../../libs/grid/engine/src/assembly/features'
import { Toolbar, useUiComponent } from '@quarelle/core'
import { IconButton } from '@quarelle/ui'

const ICON_SIZE = 18

export const toolbarDemoPlugins: PluginEntry[] = [
  {
    id: 'toolbarDemoView',
    slots: [
      {
        id: 'toolbarDemoDensity',
        slot: 'toolbarSlot',
        group: 'view',
        order: 0,
        component: function DensityCommand() {
          const Button = useUiComponent('ToolbarButton', IconButton)
          return (
            <Toolbar.Button
              data-testid="toolbar-demo-density"
              render={<Button shape="square" label="Density" />}
            >
              <Rows3 size={ICON_SIZE} />
            </Toolbar.Button>
          )
        },
      },
      {
        id: 'toolbarDemoSettings',
        slot: 'toolbarSlot',
        group: 'view',
        order: 1,
        component: function SettingsCommand() {
          const Button = useUiComponent('ToolbarButton', IconButton)
          return (
            <Toolbar.Button
              data-testid="toolbar-demo-settings"
              render={<Button shape="square" label="Settings" active />}
            >
              <SlidersHorizontal size={ICON_SIZE} />
            </Toolbar.Button>
          )
        },
      },
    ],
  },
  {
    id: 'toolbarDemoData',
    slots: [
      {
        id: 'toolbarDemoExport',
        slot: 'toolbarSlot',
        group: 'data',
        order: 10,
        component: function ExportCommand() {
          const Button = useUiComponent('ToolbarButton', IconButton)
          return (
            <Toolbar.Button
              data-testid="toolbar-demo-export"
              disabled
              render={<Button shape="square" label="Export" />}
            >
              <Download size={ICON_SIZE} />
            </Toolbar.Button>
          )
        },
      },
    ],
  },
]
