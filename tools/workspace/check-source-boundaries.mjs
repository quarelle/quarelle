import assert from 'node:assert/strict'
import {
  runtimeImports,
  addGridEdges,
  checkCycles,
} from './gridDirectories.mjs'
import { checkCssBoundaries } from './cssBoundaries.mjs'
import { ESLint } from 'eslint'
import { allowsSourceDependency, sourceProjects } from './sourceProjects.mjs'

// Use the workspace flat config and parser, including their file globs.
export async function checkSourceBoundaries() {
  const labels = { ...sourceProjects['grid-labels'], name: 'grid-labels' }
  const react = sourceProjects['grid-localization-react']
  assert.ok(allowsSourceDependency(react, labels))
  for (const tag of labels.tags) {
    const tags = labels.tags.filter(value => value !== tag)
    assert.ok(!allowsSourceDependency(react, { ...labels, tags }), tag)
  }
  // An exact neighbour alone cannot authorize an upward edge.
  for (const [from, to] of [
    ['ui-field', 'grid-engine'],
    ['grid-engine', 'ui-button'],
    ['plugin-dnd', 'feature-row-dragging'],
    ['ui-icon-button', 'ui-combobox'],
    ['grid-rendering', 'feature-cell-selection'],
  ]) {
    assert.ok(
      !allowsSourceDependency(
        { ...sourceProjects[from], dependencies: [to] },
        { ...sourceProjects[to], name: to },
      ),
      from + ' -> ' + to,
    )
  }
  const eslint = new ESLint()
  const model = sourceProjects['grid-labels'].root + '/src/index.ts'
  const adapter =
    sourceProjects['grid-localization-react'].root + '/src/index.ts'
  const selection = sourceProjects['selection-model'].root + '/src/index.ts'
  const folders = new Map()
  const a = 'src/body/a.ts'
  addGridEdges(
    folders,
    'src',
    a,
    runtimeImports(
      a,
      "import type {X} from '../loading/x'; import {type Y} from '../loading/y'; import('../header/b')",
    ),
  )
  assert.deepEqual([...folders.get('src/body')], ['src/header'])
  addGridEdges(folders, 'src', 'src/header/b.ts', ['src/loading/c.css'])
  checkCycles(folders)
  addGridEdges(folders, 'src', 'src/loading/c.css', ['src/body/a.css'])
  assert.throws(() => checkCycles(folders), /Source cycle/)
  const gridRoot = 'libs/grid/rendering/src'
  const indexEdge = new Map()
  addGridEdges(indexEdge, gridRoot, gridRoot + '/controls/demo.ts', [
    gridRoot + '/icons',
  ])
  assert.deepEqual(
    [...indexEdge.get(gridRoot + '/controls')],
    [gridRoot + '/icons'],
  )
  const css = 'libs/ui/combobox/src/Combobox.module.css'
  checkCssBoundaries(
    css,
    ".x { composes: caption from '../../styles/src/typography.module.css' }",
  )
  for (const sample of [
    "@import '../../styles/src/private.css';",
    ".x {composes: x from '../../styles/src/private.css'}",
    "@import url('../../field/src/tokens.css');",
  ])
    assert.throws(() => checkCssBoundaries(css, sample), /Combobox.module.css/)
  assert.throws(
    () =>
      checkCssBoundaries(
        'libs/ui/theme/src/theme.css',
        "@import '../../field/src/private.css';",
      ),
    /private.css/,
  )
  const cases = [
    [
      'apps/storybook-ui/stories/UI.Button.stories.tsx',
      "import {Button} from '@tessera-grid/ui'",
      'boundary',
    ],
    [
      'apps/storybook-ui/stories/UI.Button.stories.tsx',
      "import {Button} from '@quarelle/ui'",
      null,
    ],
    ...[
      "import '../test/assignRef.dom.test'",
      "import type {X} from '../test/helper'",
      "export * from '../test/helper'",
    ].map(code => ['libs/runtime/react/src/assignRef.ts', code, 'boundary']),
    [model, "import '@/lib/core/features'", 'boundary'],
    [
      'libs/ui/combobox/src/Combobox.tsx',
      "import { Field } from '../../field/src/control/Field'",
      null,
    ],
    [
      'libs/ui/combobox/src/Combobox.tsx',
      "import '../../field/src/private'",
      'deep',
    ],
    [
      'libs/ui/field/src/control/Field.tsx',
      "import type { Table } from '../../../../grid/engine/src/assembly/features'",
      'boundary',
    ],
    [
      'libs/ui/field/src/control/Field.tsx',
      "export * from '../../../combobox/src/Combobox'",
      'boundary',
    ],
    [
      'libs/grid/rendering/src/composition/DataGrid.tsx',
      "import('../../../../plugins/features/row-dragging/src/registry')",
      'boundary',
    ],
    [
      'libs/grid/engine/src/assembly/useCreateTable.ts',
      "import '../../../rendering/src/DataGrid'",
      'boundary',
    ],
    [
      'libs/plugins/features/row-dragging/src/BodyBoundary.tsx',
      "import '../../../dnd/src/parameters'",
      null,
    ],
    [
      'libs/plugins/dnd/src/DragHandler.tsx',
      "import '../../features/row-dragging/src/registry'",
      'boundary',
    ],
    [
      'libs/plugins/features/row-dragging/src/BodyBoundary.tsx',
      "import '../../cell-editing/src/types'",
      'boundary',
    ],
    ['libs/ui/button/src/Button.tsx', "require('@dnd-kit/core')", 'boundary'],
    [
      'packages/ui/src/uiKit.ts',
      "export * from '../../../libs/grid/rendering/src/composition/DataGrid'",
      'boundary',
    ],
    [
      'packages/core/src/gridCore.ts',
      "export * from '../../../libs/plugins/features/cell-editing/src'",
      'boundary',
    ],
    [
      'libs/grid/types/src/index.ts',
      "import type { Row } from '@tanstack/react-table'",
      null,
    ],
    [
      'libs/grid/types/src/index.ts',
      "export * from '../../engine/src/assembly/commonFeature.types'",
      'boundary',
    ],
    [
      'libs/ui/selection/src/groupKeys.ts',
      "import '../../selection-model/src'",
      null,
    ],
    [
      'tools/storybook/unit/example.ts',
      "import '../../../apps/storybook-ui/stories/UI.Button.stories'",
      null,
    ],
    [
      'packages/core/src/gridCore.ts',
      "import '../../../tools/storybook/unit/example'",
      'boundary',
    ],
    [
      'packages/core/src/gridCore.ts',
      "import '../../../apps/storybook-ui/.storybook/main'",
      'boundary',
    ],
    [
      'apps/storybook-grid/.storybook/main.ts',
      "import '../../storybook-ui/.storybook/main'",
      'boundary',
    ],
    [
      'apps/storybook-ui/.storybook/main.ts',
      "import '../../../.storybook/main'",
      null,
    ],
    [model, "export * from './labels'", null],
    [adapter, "import type { GridLabels } from '../../labels/src'", null],
    [adapter, "import { useMemo } from 'react'", null],
    [model, "import type { ReactNode } from 'react'", 'boundary'],
    [model, "export * from '../../localization-react/src'", 'boundary'],
    [model, "import('../../localization-react/src')", 'boundary'],
    [
      adapter,
      "type K = import('../../../ui/selection-model/src').Key",
      'boundary',
    ],
    [adapter, "import '../../labels/src/labels'", 'deep'],
    [
      selection,
      "export type { GridLabels } from '../../../grid/labels/src'",
      'boundary',
    ],
    [selection, "import '../../selection/src/groupKeys'", 'boundary'],
    [selection, "require('@quarelle/core')", 'boundary'],
    [selection, 'import(path)', 'dynamic'],
    [
      'packages/core/src/gridCore.ts',
      "import '../../../apps/docs/src/lib/reference'",
      'boundary',
    ],
    [
      'apps/storybook-grid/stories/DataGrid.Orders.stories.tsx',
      "import '../../../apps/docs/src/components/OrdersTable'",
      'boundary',
    ],
    [
      'tests/integration/docsSite.test.ts',
      "import '../../apps/docs/src/lib/translation'",
      'boundary',
    ],
    ['packages/core/src/gridCore.ts', "import('@quarelle/docs')", 'boundary'],
    [
      'apps/docs/src/components/InventoryTable.tsx',
      "import('../../../../apps/storybook-ui/stories/UI.Button.stories')",
      'boundary',
    ],
    [
      'apps/docs/src/components/InventoryTable.tsx',
      "import('../../../../../examples/localization/localization.ru')",
      null,
    ],
    [
      'packages/core/src/gridCore.ts',
      "import '../../../libs/grid/labels/src/pluginLabels'",
      'deep',
    ],
    [
      'packages/core/src/gridCore.ts',
      "declare module '../../../libs/grid/labels/src/pluginLabels' {}",
      null,
    ],
  ]
  for (const [filePath, code, expected] of cases) {
    const [result] = await eslint.lintText(code, { filePath })
    const errors = result.messages.filter(
      m => m.fatal || m.ruleId === 'quarelle/source-boundaries',
    )
    assert.deepEqual(
      errors.map(m => m.messageId),
      expected ? [expected] : [],
      filePath + ': ' + code,
    )
  }
}
