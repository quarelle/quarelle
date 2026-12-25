import { useState } from 'react'
import type { StoryObj } from '@storybook/react'
import { DataGrid } from '@quarelle/core'
import type { DemoMeta } from '../../../examples/storybook/shared/demoMeta'
import type { StoryProps } from './DataGridStory.types'
import { StoryComponent } from './DataGridStory'
import { dataGridMeta } from './dataGridMeta'
import { normalizeArgs } from './__mocks__/utils/normalizeArgs'
import { WithConsole } from './demos/StoryConsole'
import { createConsoleLog } from './demos/consoleLog'

/**
 * DataGrid renders the table returned by useCreateTable. Playground controls configure
 * the demo data and plugins. See [DataGridProps](https://quarelle.github.io/api/core/interfaces/datagridprops/)
 * for the public component API shared by all grid scenarios.
 */
const meta = {
  ...dataGridMeta,
  component: DataGrid,
  parameters: {
    ...dataGridMeta.parameters,
    controls: {
      ...dataGridMeta.parameters.controls,
      include: Object.keys(dataGridMeta.argTypes),
    },
  },
  title: 'Quarelle/DataGrid/Playground',
  id: 'tessera-datagrid-playground',
} satisfies DemoMeta<StoryProps>

export default meta

export const DataGridPlayground: StoryObj<StoryProps> = {
  name: 'Playground',
  // Все тумблеры грида по группам панели Controls (общие для всех историй). Мок
  // вложенный: дети у каждой 10-й строки видны с «Раскрытием строк»; ядро и плагины
  // по умолчанию выключены.
  args: {
    dataNesting: 'nested',
    containerHeight: '600',
    height: '500',
    maxHeight: '500',
  },
  render: function Render(args) {
    const [consoleLog] = useState(createConsoleLog)
    return (
      <WithConsole log={consoleLog} args={args}>
        <StoryComponent {...normalizeArgs(args)} />
      </WithConsole>
    )
  },
}
