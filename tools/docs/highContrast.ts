import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { join, dirname } from 'node:path'
import { guideStepCounts, storyExports, type StoryFile } from './catalog.ts'

export const highContrastFile = 'HighContrast.vr.stories.tsx'
const highContrastPath = 'apps/storybook-grid/generated/' + highContrastFile

// Existing Chromatic identities that predate source renames. New stories use the source names.
const legacyExports: Record<string, string> = {
  ComponentsMuiIcons: 'MuiIcons',
  ViewSettingsSummary: 'ViewSummary',
  ViewSettingsColumns: 'ViewColumns',
  ViewSettingsOwnSection: 'ViewOwnSection',
  ViewSettingsServerRefused: 'ViewServerRefused',
  FlexFillWidth: 'FlexFill',
}
const legacyNames: Record<string, string> = {
  QuickSearchNoColumns: 'Filtering — Quick search, no searchable columns',
  IncreasedContrastEnable:
    'DataGrid/Accessibility/Increased contrast — Enable increased contrast',
  IncreasedContrastRecipe:
    'DataGrid/Accessibility/Increased contrast — Custom palette',
  SelectedCount: 'Panels/Status bar — Selected count',
  PanelsNarrowStatusBar: 'Panels/Status bar — Narrow',
  CellFailureDiscard: 'Cells/Errors — Refused checkbox, discard',
  CellFailureDiscardMenu: 'Cells/Errors — Discard from the menu',
  UnsavedChangesDangerActions:
    'Panels/Unsaved changes — Discard from the panel',
  GroupRowCountFiltered: 'Rows/Grouping — Row count, search',
  GroupRowCountOff: 'Rows/Grouping — Row count, off',
  ServerGroupRowCount: 'Server row model/Grouping — Row count',
  PopupAssembled: 'UI/Popup/Assembled — Popups assembled',
  UndoDiscard: 'Cells/Undo & redo — Undo a discard',
  FailureLogDiscardAll: 'Panels/Failure log — Discard all',
  PinningRestore: 'Rows/Pinning — Restore',
  PinningToTop: 'Rows/Pinning — To Top',
  PinningToBottom: 'Rows/Pinning — To Bottom',
  PinningUnpin: 'Rows/Pinning — Unpin',
  PinningLimit: 'Rows/Pinning — Limit',
  PinningServerSave: 'Rows/Pinning — Server Save',
  PinningServerRefused: 'Rows/Pinning — Server Refused',
  PinningReorder: 'Rows/Pinning — Reorder',
  PinningFilterHide: 'Rows/Pinning — Filter Hide',
  PinningKeep: 'Rows/Pinning — Keep',
  PinningGroups: 'Rows/Pinning — Groups',
  ServerPinningRestore: 'Server row model/Pinning — Restore',
  ServerPinningRemoved: 'Server row model/Pinning — Removed',
  ServerPinningRefused: 'Server row model/Pinning — Refused',
}

function gridStoryFiles(): StoryFile[] {
  const root = 'apps/storybook-grid/stories'
  return readdirSync(root)
    .sort()
    .filter(
      file =>
        file.endsWith('.stories.tsx') &&
        !file.endsWith('.dev.stories.tsx') &&
        file !== highContrastFile,
    )
    .map(file => ({ file, text: readFileSync(join(root, file), 'utf8') }))
}

export function highContrastSource(files = gridStoryFiles()) {
  const counts = guideStepCounts(files)
  const ids = new Set<string>()
  const lines = [
    `import { dataGridMeta } from '../stories/dataGridMeta.tsx'
import { forced } from '../../../examples/storybook/shared/__mocks__/catalog.tsx'
import { forcedStep } from '../stories/__mocks__/catalogPlay.ts'

const meta = {
  ...dataGridMeta,
  parameters: {
    ...dataGridMeta.parameters,
    chromatic: { disableSnapshot: true },
    vrSkipReason: 'Contrast snapshots are paused until the Chromatic quota is restored.',
  },
  title: 'Quarelle/Common/High contrast',
  tags: ['!dev'],
  id: 'tessera-common-high-contrast',
}
export default meta`,
  ]
  for (const [index, source] of files.entries()) {
    const mod = 'source' + index
    const title = source.text.match(
      /title:\s*['"]Quarelle\/(?:DataGrid\/)?([^'"]+)['"]/,
    )?.[1]
    let imported = false
    for (const { file, name, body } of storyExports(source)) {
      const count = counts.get(file + ':' + name) ?? 0
      const standalone = /\bvrStates\(/.test(body)
      if (!count && !standalone) continue
      if (!title) throw Error('Missing story title: ' + file)
      if (!imported) {
        lines.push(
          `import * as ${mod} from ${JSON.stringify('../stories/' + file)}`,
        )
        imported = true
      }
      const label = body.match(/^ {2}name:\s*(['"])(.*?)\1/m)?.[2] ?? name
      const baseName = legacyNames[name] ?? title + ' — ' + label
      for (let step = standalone ? 0 : 1; step <= count; step++) {
        const id =
          'HighContrast' +
          (legacyExports[name] ?? name) +
          (step ? 'Step' + step : '')
        if (ids.has(id)) throw Error('Duplicate High contrast export: ' + id)
        ids.add(id)
        const display = baseName + (step ? ', step ' + step : '')
        const call = step
          ? `forcedStep(${mod}.default, ${mod}.${name}, ${step}, meta)`
          : `forced(${mod}.default, ${mod}.${name}, meta)`
        lines.push(`export const ${id} = {
  ...${call},
  name: ${JSON.stringify(display)},
  tags: ['!test'],
}`)
      }
    }
  }
  return lines.join('\n') + '\n'
}

export function generateHighContrast() {
  const text = highContrastSource()
  if (
    existsSync(highContrastPath) &&
    readFileSync(highContrastPath, 'utf8') === text
  )
    return highContrastPath
  mkdirSync(dirname(highContrastPath), { recursive: true })
  writeFileSync(highContrastPath, text)
  return highContrastPath
}
