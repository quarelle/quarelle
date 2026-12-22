// Compare complete import graphs using the same exclusions as LB4.
// Story adapters are measurement fixtures, never dependencies of the package.
import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { staticChunks } from './report-grid-bundle.mjs'

export async function reportPresets(bundle, gridSource, plugins) {
  const feature = name =>
    'import { ' + name + ' } from ' + plugins + ';console.log(' + name + ');\n'
  const selection = gridSource + feature('rowSelection')
  const theme =
    "import {MaterialStoryTheme} from '../../../../examples/storybook/shared/demos/MaterialStoryTheme';console.log(MaterialStoryTheme);\n"
  const icons =
    "import {materialIcons} from '../../../apps/storybook-grid/stories/demos/appearanceIcons';console.log(materialIcons);\n"
  const roles =
    "import {MaterialCheckbox} from '../../../apps/storybook-grid/stories/demos/MaterialCheckbox';import {MaterialActionButton} from '../../../apps/storybook-grid/stories/demos/MaterialActionComponents';console.log({Checkbox:MaterialCheckbox,IconButton:MaterialActionButton});\n"
  const host =
    "import {ThemeProvider,createTheme} from '@mui/material/styles';import Checkbox from '@mui/material/Checkbox';import IconButton from '@mui/material/IconButton';import Tooltip from '@mui/material/Tooltip';console.log(ThemeProvider,createTheme,Checkbox,IconButton,Tooltip);\n"
  const bridge =
    "import {useTheme} from '@mui/material/styles';console.log(useTheme);\n"
  const integration = selection + host + bridge + icons + roles
  // Diagnostic substitute for a composition with no reference to the stock checkbox.
  // No files in dist are changed. This does not test the adapter's behavior.
  const stock = resolve('dist/lib/ui/Checkbox/Checkbox.js')
  const adapter = resolve(
    'apps/storybook-grid/stories/demos/MaterialCheckbox.tsx',
  )
  const replaceCheckbox = {
    name: 'measure-checkbox-boundary',
    load(id) {
      if (resolve(id) === stock)
        return (
          'export {MaterialCheckbox as Checkbox} from ' +
          JSON.stringify(adapter)
        )
    },
  }
  const results = []
  for (const [name, source] of Object.entries({
    grid: gridSource,
    sort: gridSource + feature('columnSorting'),
    filter: gridSource + feature('columnFiltering'),
    edit: gridSource + feature('cellEditing'),
    selection,
    selectionTheme: selection + theme,
    selectionThemeIcons: selection + theme + icons,
    selectionAdapters: selection + theme + icons + roles,
    existingMui: selection + host,
    existingMuiAdapters: selection + host + theme + icons + roles,
    existingTheme: integration,
    existingThemeDirectCheckbox: integration,
  })) {
    const { chunks, gzip } = await bundle(
      'preset-' + name,
      source,
      undefined,
      name === 'existingThemeDirectCheckbox' ? [replaceCheckbox] : [],
    )
    const modules = chunks.flatMap(c =>
      Object.entries(c.modules)
        .filter(([, m]) => m.renderedLength)
        .map(([id]) => id.replaceAll('\\', '/')),
    )
    const initial = [...staticChunks(chunks)].reduce(
      (bytes, chunk) => bytes + gzipSync(chunk.code).length,
      0,
    )
    results.push({
      name,
      initial,
      gzip,
      stockCheckbox: modules.some(id =>
        id.endsWith('/dist/lib/ui/Checkbox/Checkbox.js'),
      ),
      mui: modules.some(id => id.includes('/@mui/')),
    })
  }
  console.table(results)
}
