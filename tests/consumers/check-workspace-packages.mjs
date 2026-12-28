import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { chromium } from 'playwright'
import { build, preview } from 'vite'
import {
  buildAdapterConsumer,
  checkAdapterConsumer,
} from './check-grid-adapters.mjs'
import { checkFormRegistries } from './check-form-registries.mjs'

import { packageNames } from '../../tools/workspace/workspacePackages.ts'
import { packageMaps, saveMaps } from '../../tools/build/sourceMaps.mjs'
import { checkArchives } from './check-archives.mjs'
const serve = process.argv.includes('--serve')
if (serve) process.chdir(fileURLToPath(new URL('../../', import.meta.url)))
const local = process.argv.includes('--local')
const parent = local ? resolve('tmp') : tmpdir()
if (local) mkdirSync(parent, { recursive: true })
const app = mkdtempSync(join(parent, 'quarelle-core-'))
const write = (name, body) => writeFileSync(join(app, name), body)
// pnpm passes its own configuration to scripts. npm rejects this setting.
const npmEnv = { ...process.env }
delete npmEnv.npm_config_verify_deps_before_run
const run = (bin, args, cwd = app) => {
  const cli = bin === 'pnpm' && process.env.npm_execpath
  return execFileSync(
    cli ? process.execPath : bin,
    cli ? [cli, ...args] : args,
    {
      cwd,
      env: bin === 'npm' ? npmEnv : process.env,
      stdio: bin === 'pnpm' ? ['ignore', 'ignore', 'inherit'] : 'inherit',
      shell:
        !cli && process.platform === 'win32' && ['pnpm', 'npm'].includes(bin),
    },
  )
}
try {
  const names = packageNames
  for (const pkg of names) {
    run(
      'pnpm',
      ['pack', '--reporter=silent', '--pack-destination', app],
      resolve('packages', pkg),
    )
  }
  const archives = readdirSync(app).filter(file => file.endsWith('.tgz'))
  assert.equal(archives.length, names.length)
  for (const file of archives)
    console.log(file, statSync(join(app, file)).size, 'bytes')
  const archive = name =>
    'file:./' +
    archives.find(
      file =>
        file.startsWith('quarelle-' + name + '-') &&
        /^\d/.test(file.slice(('quarelle-' + name + '-').length)),
    )
  write(
    'package.json',
    JSON.stringify({
      name: 'consumer',
      private: true,
      type: 'module',
      overrides: {
        '@quarelle/plugins-runtime': archive('plugins-runtime'),
        '@quarelle/core-runtime': archive('core-runtime'),
      },
    }),
  )
  if (local) {
    for (const n of [
      'core-runtime',
      'core',
      ...names.filter(name => name !== 'core' && name !== 'core-runtime'),
    ]) {
      const target = join(app, 'node_modules/@quarelle', n)
      mkdirSync(target, { recursive: true })
      run('tar', [
        '-xf',
        archive(n).slice(5),
        '-C',
        target,
        '--strip-components',
        '1',
      ])
      if (n === 'core') await buildAdapterConsumer(app)
    }
  } else {
    run('npm', [
      'install',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
      '--prefer-offline',
      archive('core'),
      'react@19',
      'react-dom@19',
      '@types/react@19',
      '@types/react-dom@19',
      '@tanstack/react-table@9.3.1',
    ])
    const { packages } = JSON.parse(
      readFileSync(join(app, 'package-lock.json'), 'utf8'),
    )
    assert.ok(packages['node_modules/@quarelle/core-runtime'])
    assert.ok(!packages[''].dependencies['@quarelle/core-runtime'])
    assert.equal(
      packages['node_modules/@quarelle/core'].dependencies[
        '@quarelle/core-runtime'
      ],
      packages['node_modules/@quarelle/core-runtime'].version,
    )
    for (const id of Object.keys(packages))
      assert.doesNotMatch(
        id,
        /node_modules\/(?:@quarelle\/(?:tessera|plugins|drag|ui|plugins-runtime)|@base-ui|@daypicker|@maskito|@dnd-kit|country-flag-icons|libphonenumber-js)(?:\/|$)/,
      )
    await buildAdapterConsumer(app)
    run('npm', [
      'install',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
      '--prefer-offline',
      archive('plugins'),
    ])
    const withPlugins = JSON.parse(
      readFileSync(join(app, 'package-lock.json'), 'utf8'),
    ).packages
    assert.ok(withPlugins['node_modules/@quarelle/plugins'])
    assert.ok(withPlugins['node_modules/@quarelle/plugins-runtime'])
    for (const key of Object.keys(withPlugins))
      assert.doesNotMatch(
        key,
        /node_modules\/(?:@dnd-kit|@quarelle\/(?:ui|tessera|drag))(?:\/|$)/,
      )
    run('npm', [
      'install',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
      '--prefer-offline',
      archive('ui'),
    ])
  }
  const installed = name => join(app, 'node_modules/@quarelle', name, 'dist')
  checkArchives(installed, n => statSync(join(app, archive(n).slice(5))).size)
  const modules = name =>
    readdirSync(installed(name), { recursive: true }).map(file =>
      file.replaceAll('\\', '/'),
    )
  for (const name of names) {
    const files = modules(name)
    const manifest = JSON.parse(
      readFileSync(join(installed(name), '../package.json'), 'utf8'),
    )
    assert.equal(manifest.engines.node, '>=22.12.0', name)
    assert.equal(manifest.type, 'module', name)
    assert.equal(manifest.main, manifest.exports['.'].default, name)
    assert.equal(manifest.types, manifest.exports['.'].types, name)
    const virtual = 'runtime/virtualization/src/tanstack-virtual/'
    if (name === 'core-runtime') {
      assert.ok(files.includes(virtual + 'react-virtual/index.js'))
      assert.ok(
        files.includes('types/libs/' + virtual + 'virtual-core/index.d.ts'),
      )
    } else
      assert.ok(
        !files.some(file => file.includes(virtual)),
        name + ' duplicates TanStack Virtual',
      )
    const usesShared = name === 'plugins' || name === 'ui'
    const runtime = '@quarelle/plugins-runtime'
    if (usesShared) {
      const version = JSON.parse(
        readFileSync(
          join(installed('plugins-runtime'), '../package.json'),
          'utf8',
        ),
      ).version
      assert.equal(manifest.dependencies[runtime], version, name)
      assert.ok(!files.includes('ui/calendar/src/Calendar.js'))
    } else assert.ok(!manifest.dependencies?.[runtime])
    for (const dep of ['react-day-picker', 'date-fns', '@date-fns/tz']) {
      assert.equal(
        files.some(file => file.includes('node_modules/' + dep + '/')),
        name === 'plugins-runtime',
        name + ' owns ' + dep,
      )
    }
    for (const entry of Object.values(manifest.exports))
      if (typeof entry === 'object')
        assert.ok(!entry.require && !entry.import, name)
    for (const file of files)
      assert.doesNotMatch(file, /\.(?:cjs|cts)$/, name + ' ' + file)
  }
  const coreFiles = modules('core')
  const uiFiles = modules('ui')
  const pluginManifest = JSON.parse(
    readFileSync(join(installed('plugins'), '../package.json'), 'utf8'),
  )
  assert.equal(
    pluginManifest.peerDependencies['@quarelle/core'],
    JSON.parse(readFileSync(join(installed('core'), '../package.json'), 'utf8'))
      .version,
  )
  assert.ok(!pluginManifest.dependencies['@quarelle/core'])
  const pluginFiles = modules('plugins')
  assert.deepEqual(
    pluginFiles.filter(file => file.startsWith('grid/')),
    [],
  )
  for (const view of [
    'plugins/dnd/src/controls/DragCloud',
    'plugins/dnd/src/controls/DragHandle',
    'plugins/dnd/src/OverlayHeadCell',
    'plugins/dnd/src/OverlayBodyRow',
    'plugins/action-menu/src/controls/MenuItems',
    'plugins/handle-menu/src/controls/HandleMenuPopup',
    'plugins/tree-lines/src/controls/TreeLinesLayer',
    'plugins/status-indicators/src/controls/StatusBarCount',
    'plugins/features/cell-selection/src/controls/SelectionHandle/SelectionHandle',
    'plugins/features/cell-selection/src/controls/FillFrame/FillFrame',
  ])
    assert.ok(pluginFiles.includes(view + '.js'), view)
  assert.ok(pluginFiles.some(file => file.includes('/@dnd-kit/core/')))
  assert.match(
    readFileSync(
      join(installed('plugins'), 'THIRD_PARTY_LICENSES.txt'),
      'utf8',
    ),
    /@dnd-kit\/core/,
  )
  for (const name of names) {
    for (const file of modules(name)) {
      if (name !== 'plugins')
        assert.doesNotMatch(
          file,
          /@dnd-kit|\b(?:DragCloud|OverlayHeadCell|OverlayBodyRow)\b/,
        )
      if (/\.(?:js|cjs|cts|ts)$/.test(file))
        assert.doesNotMatch(
          readFileSync(join(installed(name), file), 'utf8'),
          /['"]@dnd-kit\//,
          file,
        )
    }
  }
  for (const file of pluginFiles)
    assert.doesNotMatch(file, /^(?:grid\/engine|types\/libs\/grid\/engine)\//)
  for (const name of names) {
    const files = new Set(modules(name))
    for (const contract of [
      'ui/bubble/src/bubbleProps',
      'ui/skeleton/src/skeletonProps',
      'ui/popup/src/levels/navigationItemProps',
      'ui/tooltip/src/tooltipProps',
      'ui/checkbox/src/checkboxProps',
      'ui/field/src/control/fieldProps',
      'ui/field/src/text/textProps',
      'ui/selection/src/choiceProps',
      'ui/switch/src/switchProps',
    ]) {
      assert.equal(
        files.has('types/libs/' + contract + '.d.ts'),
        name === 'core-runtime',
        name + ' ownership of ' + contract,
      )
      assert.ok(
        !files.has(contract + '.js'),
        'Unexpected runtime module: ' + contract,
      )
    }
    if (name === 'core' || name === 'core-runtime') {
      for (const widget of [
        'ui/checkbox/src/Checkbox',
        'ui/field/src/text-area/TextArea',
        'ui/field/src/TextField',
        'ui/search-field/src/SearchField',
        'ui/field/src/layout/FieldLayout',
        'ui/switch/src/Switch',
        'ui/switch/src/index',
      ]) {
        assert.ok(
          !files.has('types/libs/' + widget + '.d.ts'),
          name + ' includes widget declaration ' + widget,
        )
      }
    }
    for (const file of [
      'ui/theme/src/portalTheme.js',
      'ui/theme/src/portalContainer.js',
    ]) {
      assert.equal(
        files.has(file),
        name === 'core-runtime',
        name + ' ownership of ' + file,
      )
    }
    for (const file of [
      'grid/rendering/src/theme/themeSource.js',
      'grid/engine/src/rows/rowMotionTiming.js',
      'grid/rendering/src/theme/types.js',
      'grid/rendering/src/controls/components.js',
      'grid/rendering/src/controls/CellIssue/CellIssue.js',
      'grid/rendering/src/icons/IconsContext.js',
      'grid/rendering/src/tooltip/rowHint.js',
    ]) {
      assert.equal(
        files.has(file),
        name === 'core',
        name + ' ownership of ' + file,
      )
    }
    for (const file of [
      'ui/theme/src/themeSource.js',
      'ui/theme/src/rowMotionTiming.js',
      'ui/theme/src/types.js',
      'ui/roles/src/components.js',
      'grid/rendering/src/icons/SvgIcon.js',
      'lib/grid/icons/icons.js',
      'ui/icons/src/SvgIcon.js',
      'ui/icon-button/src/rowHint.js',
    ])
      assert.ok(!files.has(file), name + ' stale module ' + file)
  }
  const coreSources = new Set(coreFiles)
  for (const file of pluginFiles)
    if (/^(?:grid|plugins|ui|runtime)\/.+\.(?:c?js|css)$/.test(file))
      assert.ok(!coreSources.has(file), 'Duplicated core source: ' + file)
  const primitiveFiles = new Set(modules('core-runtime'))
  for (const name of names) {
    const files = modules(name)
    for (const entry of ['ui/form/src/validation.js', 'baseFields.js'])
      assert.equal(
        files.includes(entry),
        name === 'plugins-runtime',
        name + ' owns ' + entry,
      )
    assert.equal(
      files.some(f =>
        /@base-ui\/react\/(checkbox|combobox|radio|switch|select)\//.test(f),
      ),
      name === 'plugins-runtime',
      name + ' owns Base UI fields',
    )
  }
  assert.ok([...primitiveFiles].some(file => file.includes('/@base-ui/react/')))
  for (const file of [...coreFiles, ...uiFiles, ...pluginFiles]) {
    assert.ok(!file.includes('/@base-ui/'), file)
    if (/^(?:grid|plugins|ui|runtime)\/.+\.(?:c?js|css)$/.test(file))
      assert.ok(!primitiveFiles.has(file), 'Duplicated source: ' + file)
  }
  for (const file of uiFiles) assert.doesNotMatch(file, /^(grid|plugins)\//)
  const theme = readFileSync(
    join(installed('core-runtime'), 'ui/theme/src/theme.css'),
    'utf8',
  )
  assert.match(theme, /--qrl-comp-popup-results-max-height:/)
  assert.doesNotMatch(theme, /--qrl-comp-row-height:|@quarelle\/core/)
  const sample = `
import {createElement} from 'react'
import {DataGrid,useCreateTable} from '@quarelle/core'
const data=[{id:'one',name:'Order'}]
const columns=[{id:'name',accessorKey:'name',header:'Name'}]
export function App(){
const table=useCreateTable({data,columns,enableToolbar:false})
return createElement(DataGrid,{table})
}
`
  write('app.js', sample)
  const sorted =
    "import { columnSorting } from '@quarelle/plugins'\n" +
    sample
      .replace('data,columns,', 'data,columns,plugins:[columnSorting()],')
      .replace("name:'Order'}", "name:'Order'},{id:'two',name:'Zebra'}")
  write('sorted.js', sorted)
  const draggable =
    `
import {rowDragging,columnDragging,rowPinning} from '@quarelle/plugins'
` +
    sample
      .replace(
        "name:'Order'}",
        "name:'Order'},{id:'two',name:'Zebra'},{id:'three',name:'Third'}",
      )
      .replace(
        'data,columns,',
        "data,columns,plugins:[rowDragging(),columnDragging(),rowPinning({initialRowPinning:{top:['one','two'],bottom:[]}})],",
      )
  write('draggable.js', draggable)
  write('drag.mts', draggable)
  write('drag.cts', draggable)
  const types =
    sorted +
    `
import type { ColumnFilterType, ColumnFilterValue } from '@quarelle/plugins'
// @ts-expect-error ADR 0463: filters are derived from the column.
import type { ColumnFilterDef } from '@quarelle/plugins'
// @ts-expect-error ADR 0463: the normalized loader is internal.
import type { NormalizedOptionsLoader as PluginLoader } from '@quarelle/plugins'
export const lookupKind: ColumnFilterType = 'lookup'
export type FilterCondition = ColumnFilterValue
// @ts-expect-error ADR 0457: only the grid owns the default icon map.
import { DEFAULT_ICONS } from '@quarelle/core'
// @ts-expect-error ADR 0456: use the stable CSS selector or themeClassName.
import { DATA_GRID_THEME_CLASS } from '@quarelle/core'
// @ts-expect-error ADR 0456: the portal host belongs to the UI Kit.
import { useGridPortalContainer } from '@quarelle/ui'
import type { DataGridProps, GridThemeTokens, IconReference, StubAction } from '@quarelle/core'
const pluginIcon = {key: 'download', fallback: () => null} satisfies IconReference
const actionIcon: StubAction['icon'] = pluginIcon
// @ts-expect-error a plugin-owned icon needs a component fallback
const missingIcon: IconReference = { key: 'download' }
import type { ButtonProps } from '@quarelle/ui'
type ButtonAction = Extract<ButtonProps, { href?: never }>
type ButtonLink = Extract<ButtonProps, { href: string }>
const buttonAction: ButtonAction = { children: 'Save', type: 'submit' }
const buttonLink: ButtonLink = { children: 'Guide', href: '/guide' }
// @ts-expect-error href selects the link branch
const invalidAction: ButtonAction = buttonLink
// @ts-expect-error links require href
const invalidLink: ButtonLink = { children: 'Guide' }
import type { UiThemeTokens } from '@quarelle/ui'
const uiTokens = {'--qrl-sys-accent':'red', '--qrl-comp-checkbox-size':'1rem', '--qrl-comp-disabled-opacity':0.5} satisfies UiThemeTokens
const gridTokens = {...uiTokens, '--qrl-comp-row-height':'40px'} satisfies GridThemeTokens
const style: DataGridProps['style'] = {...gridTokens, width:200, '--qrl-comp-z-index-head':3}
const appearance = {themeClassName:'orders', className:'layout', style} satisfies Pick<DataGridProps,'themeClassName'|'className'|'style'>
// @ts-expect-error UI Kit has no grid row.
const noGrid: UiThemeTokens = {'--qrl-comp-row-height':'40px'}
// @ts-expect-error Custom property lengths need units.
const noPixels: GridThemeTokens = {'--qrl-comp-row-height':40}
// @ts-expect-error Runtime measurements are private.
const runtime: DataGridProps['style'] = {'--qrl-comp-body-height':'40px'}
// @ts-expect-error Reference scales are private.
const primitive: GridThemeTokens = {'--qrl-ref-neutral-50':'red'}
// @ts-expect-error Misspelled token.
const typoStyle: DataGridProps['style'] = {'--qrl-comp-row-heigt':'40px'}
import { Checkbox, Switch, TextArea, type PortalContainer } from '@quarelle/ui'
export function portal(props: DataGridProps): PortalContainer | undefined {
  return props.portalContainer
}
const adapters = { Checkbox, Switch, TextArea } satisfies NonNullable<DataGridProps['components']>
import { Button, UiPortalProvider, useUiPortalContainer, type PhoneFieldProps, type CalendarProps, type NumberFieldProps } from '@quarelle/ui'
export function Actions(){
  const host=useUiPortalContainer()
  return createElement(UiPortalProvider,{value:host},createElement(Button,null,'Open'))
}
`
  write('types.mts', types)
  write('types.cts', types)
  const coreTypes = `
import {forwardRef, createElement} from 'react'
import {useUiComponent, type UiComponents, type UiRoleProps} from '@quarelle/core'
// ADR 0472. Use the role maps for ref targets and placeholder geometry.
// @ts-expect-error Adapter internals are not public exports.
import type {UiAdapterProps} from '@quarelle/core'
// @ts-expect-error Use the component type of a specific role.
import type {UiRoleComponent} from '@quarelle/core'
// @ts-expect-error Obtain geometry from the adapter that consumes it.
import type {UiSkeletonGeometry} from '@quarelle/core'
type CheckboxAdapter = NonNullable<UiComponents['Checkbox']>
type Geometry = NonNullable<CheckboxAdapter['skeleton']>
const geometry = {width:24,height:'24px',radius:7} satisfies Geometry
// @ts-expect-error A dimension must be a CSS length or number.
const invalidGeometry: Geometry = {width:false}
type CheckboxInputProps = Omit<UiRoleProps['Checkbox'],'ref'> & {ref?:import('react').Ref<HTMLInputElement>}
const InputAdapter = (({checked,ref}:CheckboxInputProps)=>createElement('input',{type:'checkbox',ref,checked})) satisfies CheckboxAdapter
const ProductCheckbox = Object.assign(forwardRef<HTMLInputElement,UiRoleProps['Checkbox']>(
 ({checked,label,onCheckedChange},ref)=>createElement('input',{type:'checkbox',ref,checked,'aria-label':label,onChange:event=>onCheckedChange?.(event.currentTarget.checked,event.nativeEvent)})
),{skeleton:geometry}) satisfies CheckboxAdapter
const ProductButton = forwardRef<HTMLButtonElement,UiRoleProps['IconButton']>(({label},ref)=>createElement('button',{ref},label))
const SharedButton=Object.assign(ProductButton,{skeleton:geometry})
const sharedRoles={IconButton:SharedButton,ToolbarButton:SharedButton} satisfies UiComponents
type GeometryRoles = {[K in keyof UiComponents]-?: NonNullable<UiComponents[K]> extends infer C ? 'skeleton' extends keyof C ? NonNullable<C['skeleton']> extends never ? never : K : never : never}[keyof UiComponents]
const geometryRoles:Record<GeometryRoles,true>={Checkbox:true,IconButton:true}
// ADR 0470. A consumer only imports the grid's role map.
type Issue = UiRoleProps['CellIssue']
type IssueAction = NonNullable<Issue['actions']>[number]
type IssueDetail = NonNullable<Issue['details']>[number]
const retry: IssueAction = {id:'retry',label:'Retry',onSelect(){}}
const previous: IssueDetail = {label:'Previous',value:'42'}
const issue: Issue = {label:'Error',reason:'Invalid value'}
const failure: Issue = {...issue,actions:[retry]}
const draft: Issue = {...issue,tone:'draft',details:[previous,{label:'Current',value:'140'}]}
// @ts-expect-error Commands require onSelect.
const missingHandler: IssueAction = {id:'retry',label:'Retry'}
// @ts-expect-error Detail values are formatted strings.
const unformatted: IssueDetail = {label:'Current',value:140}
// @ts-expect-error Use the role map for the component props.
import type {CellIssueProps} from '@quarelle/core'
// @ts-expect-error Use the actions element type.
import type {CellIssueAction} from '@quarelle/core'
// @ts-expect-error Use the details element type.
import type {CellIssueDetail} from '@quarelle/core'
function ProductIssue({label,reason,details,actions}:Issue) {
  return createElement('div',{'aria-label':label},reason,
    details?.map(item=>createElement('span',{key:item.label},item.value)),
    actions?.map(action=>createElement('button',{key:action.id,onClick:action.onSelect},action.label)))
}
// ADR 0471. The grid owns these roles independently of the UI kit.
type Confirmation = UiRoleProps['Question']
type Status = UiRoleProps['StatusIcon']
const question: Confirmation = {
  title:'Discard changes?',confirmLabel:'Discard',declineLabel:'Keep',danger:'confirm',
  focusOnShow:'decline',className:'confirm',layout:'stacked',icon:false,
  onConfirm:event=>event.preventDefault(),onDecline:()=>{}
}
const paste: Confirmation = {...question,danger:'decline',layout:'inline',focusOnShow:'confirm'}
const status: Status = {reason:'Filter failed',icon:'!',tone:'error'}
const hiddenColumn: Status = {...status,tone:'neutral'}
// @ts-expect-error The danger marker identifies one of the two answers.
const invalidAnswer: Confirmation = {...question,danger:'both'}
// @ts-expect-error Alert timers do not belong to a confirmation.
const timed: Confirmation = {...question,hideAfter:1000}
// @ts-expect-error Only the answers supply content.
const children: Confirmation = {...question,children:'extra'}
// @ts-expect-error The owner supplies the icon.
const missingIcon: Status = {reason:'Filter failed'}
// @ts-expect-error The reason is the accessible name.
const missingReason: Status = {icon:'!'}
// @ts-expect-error Status supports error and neutral.
const invalidTone: Status = {...status,tone:'success'}
// @ts-expect-error Use UiRoleProps['Question'].
import type {QuestionProps} from '@quarelle/core'
// @ts-expect-error Use UiRoleProps['StatusIcon'].
import type {StatusIconProps} from '@quarelle/core'
// @ts-expect-error Base UI composition stays inside the grid.
const customRender: UiRoleProps['Field'] = {render:createElement('input')}
type ComboboxProps = UiRoleProps['Combobox']
function reportChoices(props:ComboboxProps) {
 if(props.multiple) props.onValueChange(props.value.map(x=>x.value))
 else if(props.value) props.onValueChange(props.value.value)
 // @ts-expect-error Raw numeric keys must stay inside the grid.
 props.onValueChange(1)
}
type SelectProps = UiRoleProps['Select']
// @ts-expect-error Page size choices cannot mix numbers and string keys.
const mixedSelect: Pick<Extract<SelectProps,{value:number}>,'options'> = {options:[{label:'25',value:'25'}]}
function chooseDay(props:UiRoleProps['Calendar']) {
  if(props.mode==='range') {
    props.onDay('2026-03-15')
    // @ts-expect-error The grid, not the calendar, assembles the range.
    props.onDay(['2026-03-15','2026-03-18'])
  } else if(!props.required) props.onDay(null)
}
const adapters={
  Calendar:props=>createElement('button',{onClick:()=>chooseDay(props)},props.labels.today),
  TimeField:({label,value,onEnter})=>createElement('button',{onClick:()=>onEnter(value),'aria-label':label},value),
  Select:forwardRef<{focus():void},SelectProps>(({label,value,options,portalContainer},ref)=>
    createElement('button',{'aria-label':label},options.find(option=>option.value===value)?.label)),
  Field:forwardRef<HTMLInputElement,UiRoleProps['Field']>(({start,end,invalid,...input},ref)=>
    createElement('div',null,start,createElement('input',{...input,ref}),end)),
  Checkbox:ProductCheckbox,IconButton:ProductButton,CellIssue:ProductIssue,
  Question:({title,confirmLabel,declineLabel,onConfirm,onDecline}:Confirmation)=>
    createElement('div',null,title,createElement('button',{onClick:onConfirm},confirmLabel),createElement('button',{onClick:onDecline},declineLabel)),
  StatusIcon:({reason,icon}:Status)=>createElement('span',{role:'img','aria-label':reason,tabIndex:0},icon)
} satisfies UiComponents
const gridAdapters:DataGridProps['components']=adapters
function useProductButton(){return useUiComponent('IconButton',ProductButton)}
const panels = {
  toolbar: ({table}) => createElement('div',null,table.getPluginDiagnostics().length),
  statusBar: () => null,
} satisfies Pick<DataGridProps,'toolbar'|'statusBar'>
// @ts-expect-error Panels are direct DataGrid props.
type OldToolbar = UiComponents['Toolbar']
// @ts-expect-error Panels are not UI roles.
type OldStatusBar = UiRoleProps['StatusBar']
// @ts-expect-error Unknown adapter role.
type MissingRole=UiRoleProps['CustomControl']

import { definePlugin, type DefinePluginConfig, defineLabels, type TablePlugin, useCreateTable, useSlice, useTableState, usePredicateResult, useCellPending, useCellFailure, type RunCellActionOptions, type LabelDictionary } from '@quarelle/core'
import type { DataGridProps, GridFeatures, GridIcons, GridLabels, GridTableInstance, ServiceColumnInfo } from '@quarelle/core'
import type { ColumnLookup, ColumnOption, LookupContext } from '@quarelle/core'
// @ts-expect-error ADR 0463: use ColumnLookup['loadOptions'].
import type { LoadOptions } from '@quarelle/core'
// @ts-expect-error ADR 0463: only the internal adapter normalizes records.
import type { NormalizedOptionsLoader } from '@quarelle/core'
type LookupRow = { warehouseId: string }
type City = ColumnOption<string>
type CityLoader = NonNullable<ColumnLookup<LookupRow, City, string>['loadOptions']>
declare function cities(query: string, signal: AbortSignal, warehouseId?: string): Promise<readonly City[]>
const loadCities: CityLoader = (query, context) => {
  const request: LookupContext<LookupRow> = context
  if (request.kind === 'edit') return cities(query, request.signal, request.row.warehouseId)
  // @ts-expect-error Filters have no current row.
  request.row
  return cities(query, request.signal)
}
export const cityLookup = { loadOptions: loadCities } satisfies ColumnLookup<LookupRow, City, string>
// @ts-expect-error A lookup has only one source.
const mixedLookup: ColumnLookup<LookupRow, City, string> = { options: [], loadOptions: loadCities }
import type { BodyEndComponentProps } from '@quarelle/core'
// @ts-expect-error ADR 0462: the engine type is private.
import type { VirtualItem } from '@quarelle/core'
type WindowColumn = BodyEndComponentProps['virtualColumns'][number]
export function checkColumnWindow(props: BodyEndComponentProps) {
  const item: WindowColumn = props.virtualColumns[0]!
  const key: string | number | bigint = item.key
  const width: number = item.end - item.start
  const id: string = props.leafColumns[item.index]!.id
  // @ts-expect-error The slot cannot depend on engine lanes.
  item.lane
  // @ts-expect-error The window is shared with the grid.
  props.virtualColumns.push(item)
  // @ts-expect-error Geometry belongs to the grid.
  item.size = width
  return { id, key, width }
}
// @ts-expect-error ADR 0461: removed from the root entry.
import type { ActionButtonProps } from '@quarelle/core'
// @ts-expect-error ADR 0461: removed from the root entry.
import type { LinkProps } from '@quarelle/core'
// @ts-expect-error ADR 0461: removed from the root entry.
import type { BodyEvents } from '@quarelle/core'
// @ts-expect-error ADR 0461: removed from the root entry.
import type { BodyEventTarget } from '@quarelle/core'
// @ts-expect-error ADR 0461: removed from the root entry.
import type { RootContributionContext } from '@quarelle/core'
// @ts-expect-error ADR 0461: removed from the root entry.
import type { RootHookProps } from '@quarelle/core'
// @ts-expect-error ADR 0461: removed from the root entry.
import type { NavigationKeyEvent } from '@quarelle/core'
// @ts-expect-error ADR 0461: removed from the root entry.
import type { NavigationKeyContext } from '@quarelle/core'
// @ts-expect-error ADR 0461: removed from the root entry.
import type { NavigationKeys } from '@quarelle/core'
import type { PluginBody, PluginKeysBody, PluginKeyContext, PluginKeyEvent, PluginRootContext, PluginRootHookProps, PluginBodyEventTarget, PluginBodyEvents } from '@quarelle/core'
const events = {
  click(event: MouseEvent, target: PluginBodyEventTarget) { target.cellElement?.focus(); event.preventDefault() },
} satisfies PluginBodyEvents
const keys = {
  onKey(event: PluginKeyEvent, context: PluginKeyContext) { return event.key === 'Home' && context.active.rowIndex === 0 },
} satisfies PluginKeysBody
const body = {
  root: {
    events,
    attrs: (context: PluginRootContext) => ({ 'data-navigation': String(context.navigation) }),
    useRoot(props: PluginRootHookProps) { props.getScrollElement() },
  },
  keys,
} satisfies PluginBody
definePlugin<{}>()({ id: 'key-example', body: () => body })
// @ts-expect-error Only the internal contribution adds an id.
const privateKeyId: PluginKeysBody = { ...keys, id: 'key-example' }
// @ts-expect-error ADR 0452: use LabelDictionary.
import type { PluginDictionary } from '@quarelle/core'
// @ts-expect-error ADR 0452: DataGrid checks excess keys.
import type { ExactLabelDictionary } from '@quarelle/core'
// @ts-expect-error ADR 0452: use ReturnType<typeof notes>.
import type { LabelsOf } from '@quarelle/core'
type Notes = { title: string; summary: (author:string,count:number)=>string }
const makeNotes = defineLabels<Notes>()
const defaults = {title:'Notes', summary:'{author}: {count} notes'}
const names = {summary: ['author','count']} as const
const notes = makeNotes('notes', {...defaults,summary_one:'{author}: one note'}, names)
declare module '@quarelle/core' {interface PluginLabels { notes: typeof notes }}
const resolvedNotes: ReturnType<typeof notes> = { title: 'Notes', summary: (author, count) => author + count.toFixed(0) }
const extraKeys = { table: 'Table', unexpected: 'Unexpected' }
// @ts-expect-error A separately declared dictionary still rejects unknown keys on the grid.
const gridLabels: DataGridProps<typeof extraKeys>['localization'] = extraKeys
const translated: LabelDictionary = { 'notes.summary_few':'{author}: {count} записи', 'notes.summary': (author,count) => author + count.toFixed(0) }
// @ts-expect-error All function labels need a parameter list.
makeNotes('notes', defaults, {})
// @ts-expect-error Parameter maps cannot add keys even with no functions.
defineLabels<{ title: string }>()('title', { title: 'Title' }, { title: [] })
const extra = {...defaults, titlle:'Typo'}
// @ts-expect-error Extra keys are also rejected for named objects.
makeNotes('notes', extra, names)
// @ts-expect-error Missing required default.
makeNotes('notes', {title:'Notes'}, names)
// @ts-expect-error Only labels with count support plurals.
makeNotes('notes', {...defaults,title_one:'Note'}, names)
// @ts-expect-error There is no count argument.
makeNotes('notes', {...defaults,summary_one:'Note'}, {summary:['author','total']})
// @ts-expect-error Unknown plural form.
makeNotes('notes', {...defaults,summary_otherwise:'Notes'}, names)
// @ts-expect-error Parameter names must match the function arity.
makeNotes('notes', defaults, {summary:[]})
// @ts-expect-error Missing the second name.
makeNotes('notes', defaults, {summary:['author']})
// @ts-expect-error Too many names.
makeNotes('notes', defaults, {summary:['author','count','extra']})
// @ts-expect-error String labels have no parameters.
makeNotes('notes', defaults, {...names,title:[]})
// @ts-expect-error Unknown translated key.
const unknownKey:LabelDictionary = {'notes.missing':'xx'}
// @ts-expect-error Cannot pluralize a string label.
const badForm:LabelDictionary = {'notes.title_one':'Note'}
export type CoreFeature = GridFeatures<readonly []>['commonFeature']
export type CoreLabel = GridLabels['table']
export const obsoleteIconKeys: Record<Extract<keyof GridIcons, 'checkboxOutline' | 'saveFailed' | 'cancelAction' | 'failureShow'>, never> = {}

export function gridProps(table: GridTableInstance, icons: Partial<GridIcons>): DataGridProps {
  return { table, icons }
}
const labels: LabelDictionary = {
  announceLoaded_one: 'One row',
  // @ts-expect-error У этой подписи нет параметра count.
  table_one: 'Table',
}
const data = [{ id: 'one', name: 'Order' }]
const columns = [{ id: 'name', accessorKey: 'name' }]
// @ts-expect-error The intermediate builder is not a public export (ADR 0449).
import type { PluginFactoryBuilder } from '@quarelle/core'
type RemoteOptions = { url: string }
const remoteConfig = {
  id: 'remote',
  options: ({ url, enabled }) => ({ url: url.trim(), enabled }),
} satisfies DefinePluginConfig<RemoteOptions>
const buildRemote: ReturnType<typeof definePlugin<RemoteOptions>> = definePlugin<RemoteOptions>()
const remote = buildRemote(remoteConfig)
const checkedUrl: string = remoteConfig.options({ url: '/api' }).url
const plain = { id: 'plain' } satisfies DefinePluginConfig
definePlugin()(plain)()
const typo = {
  id: 'typo',
  // @ts-expect-error Unknown configuration key
  optons: () => ({}),
} satisfies DefinePluginConfig<RemoteOptions>
const badKeys = {
  id: 'badKeys',
  // @ts-expect-error Only declared option keys can be fixed at mount
  lifetime: ['missing'],
} satisfies DefinePluginConfig<RemoteOptions>
// @ts-expect-error Required plugin options cannot be omitted
remote()
// @ts-expect-error Passing undefined also omits required options
remote(undefined)
// @ts-expect-error Disabling a plugin does not provide its required url
remote({ enabled: false })
// @ts-expect-error The built-in option accepts only boolean
remote({ url: '/api', enabled: 1 })
// @ts-expect-error The built-in option cannot be redefined as a string
definePlugin<{ enabled: string }>()
const entry = remote({ url: '/api', enabled: true })
const publicEntry: TablePlugin = entry
// @ts-expect-error Internal arguments
entry.args
// @ts-expect-error Internal assembly callback
entry.configure
// @ts-expect-error Internal state slice descriptors
entry.stateSlices
const optional = definePlugin<{ badge?: boolean }>()({ id: 'optional' })
optional()
optional({ enabled: false })
type SaveOptions = { onSave: () => void }
const saveConfig = {
  id: 'save',
  hooks: ({ onSave }) => ({ onSave }),
} satisfies DefinePluginConfig<SaveOptions>
const withHooks = definePlugin<SaveOptions>()(saveConfig)
// @ts-expect-error The hooks overload also requires its arguments
withHooks()
const table = useCreateTable({ data, columns, plugins: [entry, optional(), withHooks({ onSave() {} })] })
const navigation: import('@quarelle/core').WidgetNavigation = table.navigation
navigation.canOpen({ widget: 'quickSearch' })
// @ts-expect-error Lazy loading belongs to the built-in toolbar.
table.navigation.declareLazy
// @ts-expect-error Public services expose only destination registration and navigation.
navigation.declareLazy
const localized = useCreateTable({ data, columns, locale: 'en-US', dateLocale: 'fr-FR' })
const calendarLocale: string | undefined = localized.options.dateLocale
// @ts-expect-error Calendar locales are BCP 47 strings, not adapter objects.
useCreateTable({ data, columns, dateLocale: { code: 'fr' } })
const order: string[] = useSlice(table, 'columnOrder')
const count: number = useTableState(table, state => state.columnOrder.length)
const active: boolean = usePredicateResult(() => count > 0)
const indicator: RunCellActionOptions['indicator'] = useCellPending(table, 'one', 'name')
const result: Promise<number> = table.runCellAction({ cell: ['one', 'name'] }, async ({signal}) => signal.aborted ? 0 : 1, { id: 'save', retry: true })
table.cancelPending({ kind: 'cellAction', id: 'save' })
// @ts-expect-error ADR 0447 requires a callback
table.runCellAction({ row: 'one' }, Promise.resolve(1))
// @ts-expect-error ADR 0447 removes the previous method
table.trackCellAction({ row: 'one' }, Promise.resolve(1))
const reason: string | undefined = useCellFailure(table, 'one', 'name')?.reason
table.reportAction({ plugin: 'test', action: 'save', source: 'api' })
// @ts-expect-error ADR 0446 removes the standalone helper
import { reportAction } from '@quarelle/core'
gridProps(table, {})
const column = table.getColumn('name')!
const service: ServiceColumnInfo | undefined = column.getServiceColumn()
const owner: string | undefined = service?.pluginId
// @ts-expect-error ADR 0445 removes the redundant predicate.
column.getIsActionsColumn()
table.getRenderSlots()
const row = table.getRowSource().at(0)
const name: string | undefined = row?.original.name
// @ts-expect-error У строки нет такого поля.
row?.original.unknownField
// @ts-expect-error Сортировку не подключали.
table.setSorting([])
`
  write('core-only.mts', coreTypes)
  write('core-only.cts', coreTypes)
  write(
    'sorting.mts',
    `
import { columnSorting } from '@quarelle/plugins'
import { useCreateTable, type LabelDictionary } from '@quarelle/core'
// @ts-expect-error ADR 0453: migrated to statusSummary.title.
const oldSummary: LabelDictionary = {statusSummary:'Summary'}
// @ts-expect-error ADR 0453: obsolete key.
const obsolete: LabelDictionary = {actionFailedRetry:'Retry'}
const labels: LabelDictionary = {
  announceLoaded_zero: 'No rows',
  'statusSummary.title':'Summary',
  'statusIndicators.hasHidden':'Hidden',
  'objectTarget.cell':(column,row)=>column + row.toFixed(0),
  'cellEditing.saveFailed':'Failed',
  'cellEditing.writeOverLimit':(count,max)=>count.toFixed(0)+max,
  'filtering.summaryBoth':'Both',
  'rowSelection.selectedRows_few': '{count} строки',
  'rowSelection.selectedRows': count => count.toFixed(0),
  // @ts-expect-error У этой подписи плагина нет параметра count.
  'rowSelection.selectRow_few': 'Select',
}
const table = useCreateTable({
  data: [{ id: 'one', name: 'Order' }],
  columns: [{ id: 'name', accessorKey: 'name' }],
  plugins: [columnSorting()],
})
table.setSorting([{ id: 'name', desc: false }])
const name: string | undefined = table.getRowSource().at(0)?.original.name
`,
  )
  // Compile the actual client examples without workspace paths or ambient
  // feature declarations. Keep them out of the core-only type program.
  const examples = []
  for (const readme of ['README.md', 'README.ru.md']) {
    const markdown = readFileSync(readme, 'utf8')
    const blocks = [...markdown.matchAll(/^```tsx\r?\n([\s\S]*?)^```\r?$/gm)]
    assert.ok(blocks.length, `Missing TSX example in ${readme}`)
    for (const [index, [, code]] of blocks.entries()) {
      const file = `${readme}.${index + 1}.tsx`
      write(file, code)
      examples.push(file)
    }
  }
  for (const dir of ['apps/docs/snippets', 'examples/orders']) {
    mkdirSync(join(app, dir), { recursive: true })
    for (const file of readdirSync(dir).filter(name => /\.tsx?$/.test(name))) {
      const path = join(dir, file)
      copyFileSync(path, join(app, path))
      examples.push(path)
    }
  }
  if (local) {
    // The IconButton guide and MUI adapter use optional dependencies from the workspace.
    const { writeStoryExamples } = await import('./check-story-sources.mjs')
    examples.push(...(await writeStoryExamples(app)))
    const adapter = 'examples/storybook/shared/demos/material-combobox.tsx'
    copyFileSync(adapter, join(app, 'material-combobox.tsx'))
    examples.push('material-combobox.tsx')
  } else {
    // Snippets show these libraries. The packages must work without them, so they are
    // removed right after the type check.
    const { dependencies, devDependencies } = JSON.parse(
      readFileSync('package.json', 'utf8'),
    )
    const versions = { ...dependencies, ...devDependencies }
    run('npm', [
      'install',
      '--no-save',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
      '--prefer-offline',
      ...[
        '@mui/material',
        '@emotion/react',
        '@emotion/styled',
        'lucide-react',
      ].map(name => name + '@' + versions[name]),
    ])
  }
  run(process.execPath, [
    resolve('node_modules/typescript/bin/tsc'),
    '--ignoreConfig',
    '--noEmit',
    '--strict',
    '--target',
    'es2022',
    '--module',
    'esnext',
    '--moduleResolution',
    'bundler',
    '--jsx',
    'react-jsx',
    '--types',
    'react',
    ...examples,
  ])
  if (!local)
    run('npm', ['prune', '--ignore-scripts', '--no-audit', '--no-fund'])
  console.log(
    'Checked',
    examples.length,
    'examples against packed declarations',
  )
  for (const mode of ['nodenext', 'node20']) {
    const flags = [
      resolve('node_modules/typescript/bin/tsc'),
      '--ignoreConfig',
      '--noEmit',
      '--strict',
      '--target',
      'es2022',
      '--module',
      mode,
    ]
    // Проверяем ядро без расширений, которые могли бы прийти через плагины.
    const coreArgs = [...flags, 'core-only.mts', 'core-only.cts']
    run(process.execPath, coreArgs)
    // Inspect resolved declarations transitively, without UI or plugin entries.
    const files = execFileSync(
      process.execPath,
      [...coreArgs, '--listFilesOnly'],
      {
        cwd: app,
        encoding: 'utf8',
        maxBuffer: 8 * 1024 * 1024,
      },
    )
      .replaceAll('\\', '/')
      .split(/\r?\n/)
    assert.ok(
      files.some(file => file.endsWith('/@quarelle/core/dist/index.d.ts')),
      'Missing packed core declarations',
    )
    assert.deepEqual(
      files.filter(file =>
        /\/@quarelle\/(?:plugins|plugins-runtime|ui|tessera)\//.test(file),
      ),
      [],
      'Grid adapters must resolve from core alone',
    )
    assert.deepEqual(
      files.filter(file =>
        /\/(?:@tanstack\/(?:react-virtual|virtual-core)|vendor\/tanstack-virtual)\/|\/@quarelle\/core-runtime\/dist\/(?:.*\/)?virtualizer\.d\.[cm]?ts$/.test(
          file,
        ),
      ),
      [],
      'ADR 0462: core reached virtualizer declarations in ' + mode,
    )
    run(process.execPath, [
      ...flags,
      'sorting.mts',
      'types.mts',
      'drag.mts',
      'drag.cts',
      'types.cts',
    ])
  }
  write(
    'ssr.js',
    `
import assert from 'node:assert/strict'
import {createElement} from 'react'
import {renderToString} from 'react-dom/server'
import {createRequire} from 'node:module'
import {App} from './app.js'
const require=createRequire(import.meta.url)
assert.ok(renderToString(createElement(App)).length>0)
assert.ok(require('@quarelle/core').DataGrid)
for(const load of [require, spec=>import(spec)]){
const plugins=await load('@quarelle/plugins')
assert.equal(plugins.columnSorting().id,'columnSorting')
const core=await load('@quarelle/core')
assert.ok(!('reportAction' in core))
for(const hook of ['useSlice','useTableState','usePredicateResult','useCellPending','useCellFailure']){
  assert.equal(typeof core[hook],'function',hook)
}
for(const [key,owner] of Object.entries({
  ROW_SELECTION_COLUMN_ID:'rowSelection',
  ROW_EXPANDING_COLUMN_ID:'rowExpanding',
  ROW_DRAGGING_COLUMN_ID:'rowDragging',
  ROW_ACTIONS_COLUMN_ID:'rowActions',
})){
  assert.equal(plugins[key],'actionColumn__'+owner,key)
  assert.ok(!(key in core),key)
}
for(const key of ['getActionColumnId','COLUMN_ACTIONS_SIZE','COLUMN_SELECTION_ID','COLUMN_EXPANDING_ID','COLUMN_DRAGGING_ID']){
  assert.ok(!(key in core) && !(key in plugins),key)
}
assert.equal(plugins.rowDragging().id,'rowDragging')
assert.equal(plugins.columnDragging().id,'columnDragging')
const primitives=await load('@quarelle/core-runtime')
const bridge=await load('@quarelle/core-runtime/internal')
const ui=await load('@quarelle/ui')
const shared=await load('@quarelle/plugins-runtime')
for(const key of ['ListBox','Segments','SelectTrigger','Checkbox','RadioGroup'])assert.equal(shared[key],ui[key],key)
for(const key of Object.keys(primitives)){
  assert.equal(primitives[key],bridge[key],key)
  assert.equal(primitives[key],ui[key],key)
}
assert.ok(ui.PhoneField && ui.Calendar && ui.NumberField)
assert.ok(!ui.DataGrid && !ui.useCreateTable)
assert.match(renderToString(createElement(ui.TextLink,{href:'/help'},'Help')),/Help/)
}
`,
  )
  // Start with require in a fresh process. Loading ESM first can mask loader failures.
  write(
    'require.cjs',
    `
const assert=require('node:assert/strict')
const {createElement}=require('react')
const {renderToStaticMarkup}=require('react-dom/server')
const names=${JSON.stringify(names)}
const sync=names.map(name=>require('@quarelle/'+name))
async function check(){
  const modules=await Promise.all(names.map(name=>import('@quarelle/'+name)))
  for(const [i,mod] of modules.entries()){
    for(const key of Object.keys(mod))assert.equal(sync[i][key],mod[key],names[i]+'/'+key)
  }
  const primitives=names.indexOf('core-runtime')
  const ui=names.indexOf('ui')
  for(const [from,to] of [[sync[primitives],modules[ui]],[modules[primitives],sync[ui]]]){
    const value={}
    function Probe(){return to.useUiPortalContainer()===value?'shared':'split'}
    assert.equal(renderToStaticMarkup(createElement(from.UiPortalProvider,{value},createElement(Probe))),'shared')
  }
  console.log('require + import identity OK',process.version)
}
check().catch(error=>{console.error(error);process.exitCode=1})
`,
  )
  const minimum = process.env.QUARELLE_MIN_NODE
  if (minimum)
    assert.equal(
      execFileSync(minimum, ['--version'], { encoding: 'utf8' }).trim(),
      'v22.12.0',
    )
  for (const runtime of new Set([process.execPath, minimum].filter(Boolean))) {
    for (const file of ['require.cjs', 'ssr.js'])
      execFileSync(runtime, [file], { cwd: app, stdio: 'inherit' })
  }
  write(
    'hydrate.mjs',
    `
    import {createElement} from 'react'
    import {renderToString} from 'react-dom/server'
    import {App} from './sorted.js'
    import {writeFileSync} from 'node:fs'
    writeFileSync('markup.html',renderToString(createElement(App)))
  `,
  )
  run(process.execPath, ['hydrate.mjs'])
  const markup = readFileSync(join(app, 'markup.html'), 'utf8')
  write(
    'index.html',
    '<button id="context">Check context</button><button id="drag">Drag</button><div id="root" style="height:300px">' +
      markup +
      '</div><script type="module" src="/main.js"></script>',
  )
  for (const name of ['main.js', 'orders.jsx', 'export.jsx', 'flows.jsx'])
    write(name, readFileSync(resolve('apps/grid-e2e/src', name), 'utf8'))
  write(
    'probe.js',
    `
import {createRoot} from 'react-dom/client'
import {createElement} from 'react'
import {forwardRef} from 'react'
const ProductField=forwardRef(({start,end,invalid,...props},ref)=>createElement('div',{'data-product-field':''},start,createElement('input',{...props,ref}),end))
import {Skeleton,useUiPortalContainer, Checkbox, ListBox} from '@quarelle/ui'
import {useUiLocale} from '@quarelle/core-runtime/internal'
import {DataGrid,useCreateTable,Toolbar} from '@quarelle/core'
import {quickSearch,QuickSearch,FilteredRowsCount} from '@quarelle/plugins'
function SearchStatus(){return createElement('section',null,createElement(FilteredRowsCount))}
function SearchToolbar(){return createElement(Toolbar,null,createElement(QuickSearch),createElement(Toolbar.Link,{href:'#directory'},'Directory'))}
const host = document.body.appendChild(document.createElement('aside'))
host.id = 'probe-portal'
function SharedHeader(){
  const {locale}=useUiLocale()
  const portal=useUiPortalContainer()
  return locale==='ru-RU' && portal===host ? createElement(Skeleton) : 'Missing context'
}
function Probe(){
const table=useCreateTable({locale:'ru-RU',enableKeyboardNavigation:true,data:[{id:'probe',name:'Test'},{id:'other',name:'Other'}],columns:[{id:'name',accessorKey:'name',header:SharedHeader}],getRowId:row=>row.id,plugins:[quickSearch({toolbar:false,debounceMs:0})]})
return createElement(DataGrid,{table,portalContainer:host,toolbar:SearchToolbar,statusBar:SearchStatus,components:{Field:ProductField,Skeleton:()=>createElement('b',null,'Shared context')}})
}
const probe=document.body.appendChild(document.createElement('div'))
probe.style.height='200px'
createRoot(probe).render(createElement(Probe))
const field=document.body.appendChild(document.createElement('section'))
createRoot(field).render(createElement(Checkbox,{checked:true},'Include totals'))
const list=document.body.appendChild(document.createElement('section'))
const options=Array.from({length:1000},(_,i)=>({label:'Item '+i,value:String(i)}))
createRoot(list).render(createElement(ListBox,{label:'Virtual list',virtualized:true,options,value:'0',onValueChange:value=>{list.dataset.selected=value}}))
`,
  )
  write(
    'logic.js',
    `
import { UiLocaleProvider } from '@quarelle/core-runtime'
import { useCreateTable } from '@quarelle/core'
globalThis.keep = [UiLocaleProvider, useCreateTable]
`,
  )
  const logic = await build({
    configFile: false,
    root: app,
    logLevel: 'error',
    build: { write: false, rollupOptions: { input: join(app, 'logic.js') } },
  })
  assert.ok(!logic.output.some(file => file.fileName.endsWith('.css')))
  // ADR 0458. Count rendered modules, including async chunks.
  async function checkIcons(imports, expectedFactoryCount) {
    write('icons.js', 'export {' + imports + "} from '@quarelle/ui'")
    const result = await build({
      configFile: false,
      root: app,
      logLevel: 'error',
      build: {
        write: false,
        rollupOptions: {
          input: join(app, 'icons.js'),
          preserveEntrySignatures: 'strict',
        },
      },
    })
    const modules = result.output
      .flatMap(chunk => (chunk.type === 'chunk' ? chunk.moduleIds : []))
      .map(id => id.replaceAll('\\', '/'))
      .filter(id => id.includes('/lucide-react/dist/esm/'))
    assert.equal(
      modules.filter(id => id.endsWith('/createLucideIcon.js')).length,
      expectedFactoryCount,
      imports,
    )
    if (!expectedFactoryCount) assert.deepEqual(modules, [])
    else {
      assert.ok(modules.some(id => id.endsWith('/icons/chevron-down.js')))
      assert.ok(modules.some(id => id.endsWith('/icons/calendar-days.js')))
      for (const id of modules)
        assert.doesNotMatch(
          id,
          /\/icons\/(?:undo-2|eraser|download|rows-3)\.js$/,
        )
    }
  }
  await checkIcons('Button', 0)
  await checkIcons('Button,Select,DateField', 1)
  // A standalone UI import must not pull the grid, unused fields or a second theme.
  write(
    'link.js',
    "import {TextLink} from '@quarelle/ui';globalThis.Link=TextLink",
  )
  const standalone = await build({
    configFile: false,
    root: app,
    logLevel: 'error',
    build: { write: false, rollupOptions: { input: join(app, 'link.js') } },
  })
  const linkCSS = standalone.output
    .filter(f => f.fileName.endsWith('.css'))
    .map(f => f.source)
    .join('')
  assert.equal(
    linkCSS.split('--qrl-comp-popup-results-max-height:').length - 1,
    1,
  )
  assert.doesNotMatch(linkCSS, /--qrl-comp-row-height:/)
  for (const chunk of standalone.output)
    if (chunk.type === 'chunk')
      for (const id of chunk.moduleIds)
        assert.doesNotMatch(
          id.replaceAll('\\', '/'),
          /\/(?:vendor\/tanstack-virtual|@quarelle\/(?:core|plugins-runtime)|@daypicker|@maskito|libphonenumber-js|country-flag-icons)\//,
        )
  write(
    'list.js',
    "import {ListBox} from '@quarelle/ui';globalThis.List=ListBox",
  )
  const listOnly = await build({
    configFile: false,
    root: app,
    logLevel: 'error',
    build: { write: false, rollupOptions: { input: join(app, 'list.js') } },
  })
  const listModules = listOnly.output
    .flatMap(chunk => (chunk.type === 'chunk' ? chunk.moduleIds : []))
    .map(id => id.replaceAll('\\', '/'))
  assert.ok(
    listModules.some(id =>
      id.includes('/runtime/virtualization/src/tanstack-virtual/'),
    ),
  )
  for (const id of listModules)
    assert.doesNotMatch(
      id,
      /\/(?:@quarelle\/(?:core|plugins|drag)|@daypicker|react-day-picker|date-fns)\//,
    )
  // The primitives archive owns Base UI. A grid-only app must still omit
  // the adapters for fields that are exclusive to the standalone UI Kit.
  const gridOnly = await build({
    configFile: false,
    root: app,
    logLevel: 'error',
    build: {
      write: false,
      rollupOptions: {
        input: join(app, 'app.js'),
        preserveEntrySignatures: 'strict',
      },
    },
  })
  const gridModules = gridOnly.output
    .flatMap(chunk => (chunk.type === 'chunk' ? chunk.moduleIds : []))
    .map(id => id.replaceAll('\\', '/'))
  assert.ok(gridModules.some(id => id.includes('/@quarelle/core/')))
  // ADR 0459: shared SVGs may still be needed by the kit, but plugin-only
  // implementations must not enter the grid's eager or lazy chunks.
  for (const id of gridModules)
    assert.doesNotMatch(
      id,
      /\/lucide-react\/dist\/esm\/icons\/(?:download|rows-3|history|pin|chevrons-up-down|file-text|chevrons-left|grip-vertical)\.js$/,
    )
  for (const id of gridModules)
    assert.doesNotMatch(
      id,
      /\/(?:@quarelle\/(?:plugins|ui|plugins-runtime)\/|baseFields\.js$|@base-ui\/react\/(?:combobox|checkbox|select|radio|switch)\/)/,
    )
  write('pinned.js', sorted.replaceAll('columnSorting', 'rowPinning'))
  for (const entry of ['sorted.js', 'pinned.js']) {
    const sorting = await build({
      configFile: false,
      root: app,
      logLevel: 'error',
      build: {
        write: false,
        rollupOptions: {
          input: join(app, entry),
          preserveEntrySignatures: 'strict',
        },
      },
    })
    const features = new Set()
    for (const chunk of sorting.output) {
      if (chunk.type === 'asset' && chunk.fileName.endsWith('.css'))
        assert.doesNotMatch(
          chunk.source,
          /var\(--qrl-comp-drag-cloud-radius\)/,
          entry,
        )
      if (chunk.type === 'chunk')
        for (const raw of chunk.moduleIds) {
          const id = raw.replaceAll('\\', '/')
          assert.doesNotMatch(
            id,
            /\/(?:@dnd-kit|@daypicker|react-day-picker|date-fns|@quarelle\/ui)\//,
          )
          // Pinning opens an action menu. Sorting needs no shared controls.
          if (id.includes('/@quarelle/plugins-runtime/'))
            assert.ok(
              entry === 'pinned.js' &&
                /\/(?:ui\/popup\/src\/menu\/Menu(?:Parts|Sections)\.js|node_modules\/clsx\/dist\/clsx\.js)$/.test(
                  id,
                ),
              id,
            )
          assert.doesNotMatch(id, /\/ui\/calendar\//)
          assert.doesNotMatch(
            id,
            /\/(?:plugins\/dnd|plugins\/features\/(?:row-dragging|column-dragging))\b/,
            entry,
          )
          const feature = id.match(/\/plugins\/features\/([^/]+)\//)?.[1]
          if (feature) features.add(feature)
        }
    }
    if (entry === 'sorted.js')
      assert.deepEqual([...features].sort(), [
        'column-sorting',
        'column-sorting-model',
      ])
    else assert.ok(features.has('row-pinning'))
  }
  const result = await build({
    configFile: false,
    root: app,
    logLevel: 'error',
    plugins: [packageMaps(names, installed)],
    build: { outDir: join(app, 'dist'), sourcemap: 'hidden' },
  })
  const diagnostics = resolve('tmp/grid-e2e', local ? 'local' : 'installed')
  // Rolldown's generated bootstrap has no original source. Keep its digest
  // for V8 script identity without attributing any hits to library code.
  const generated = {}
  for (const chunk of result.output) {
    if (
      chunk.type !== 'chunk' ||
      chunk.map ||
      !/^assets\/rolldown-runtime-[\w-]+\.js$/.test(chunk.fileName)
    )
      continue
    assert.ok(
      chunk.moduleIds.every(
        id => id.startsWith('\0') || id === 'rolldown:runtime',
      ),
      JSON.stringify(chunk.moduleIds),
    )
    generated[chunk.fileName] = {
      version: 3,
      names: [],
      sources: [],
      sourcesContent: [],
      mappings: '',
    }
  }
  const maps = saveMaps(
    join(app, 'dist'),
    join(diagnostics, 'source-maps.json'),
    generated,
  )
  copyFileSync(
    resolve('packages/plugins/.source-maps/worker.json'),
    join(diagnostics, 'worker-map.json'),
  )
  const sources = Object.values(maps).flatMap(entry => entry.map.sources)
  for (const area of ['grid', 'ui', 'plugins'])
    assert.ok(
      sources.some(
        s => s.startsWith('libs/' + area + '/') && /\.tsx?$/.test(s),
      ),
      'Missing original ' + area + ' sources in consumer',
    )
  mkdirSync(join(diagnostics, 'scripts'), { recursive: true })
  for (const chunk of result.output) {
    if (chunk.type !== 'chunk') continue
    assert.ok(
      maps[chunk.fileName],
      'Missing application map: ' + chunk.fileName,
    )
    writeFileSync(
      join(diagnostics, 'scripts', maps[chunk.fileName].sha256 + '.js.gz'),
      gzipSync(readFileSync(join(app, 'dist', chunk.fileName))),
    )
  }
  const virtualModules = result.output
    .flatMap(chunk => (chunk.type === 'chunk' ? chunk.moduleIds : []))
    .map(id => id.replaceAll('\\', '/'))
  for (const entry of ['virtual-core', 'react-virtual']) {
    const copies = virtualModules.filter(id =>
      id.endsWith(
        '/runtime/virtualization/src/tanstack-virtual/' + entry + '/index.js',
      ),
    )
    assert.equal(copies.length, 1, entry)
    assert.ok(copies[0].includes('/@quarelle/core-runtime/'))
  }
  const css = result.output
    .filter(file => file.fileName.endsWith('.css'))
    .map(file => file.source)
    .join('')
  assert.equal(css.split('--qrl-comp-popup-results-max-height:').length - 1, 1)
  assert.match(css, /--qrl-ref-font-size-12:/)
  assert.doesNotMatch(css, /tsr-/)
  assert.match(css, /\.qrl-theme/)
  assert.match(css, /\[data-qrl-ui\]/)
  assert.match(css, /data-grid-theme/)
  assert.doesNotMatch(css, /@import[^;]*(?:quarelle|tessera-grid)/)
  if (
    serve ||
    !process.argv.includes('--no-browser') ||
    process.argv.includes('--smoke')
  ) {
    if (!serve) {
      const browser = await chromium.launch()
      try {
        const { checkChromiumCoverage } =
          await import('./check-chromium-coverage.mjs')
        await checkChromiumCoverage(browser)
        if (!process.argv.includes('--smoke')) {
          await checkAdapterConsumer(app, browser)
          await checkFormRegistries(
            join(app, 'node_modules/@quarelle'),
            browser,
          )
        }
      } finally {
        await browser.close()
      }
    }
    const server = await preview({
      root: app,
      configFile: false,
      preview: { host: '127.0.0.1', port: serve ? 4197 : 0, strictPort: true },
    })
    try {
      if (serve) {
        await new Promise(done => {
          process.once('SIGINT', done)
          process.once('SIGTERM', done)
        })
      } else {
        const cli = createRequire(import.meta.url).resolve(
          '@playwright/test/cli',
        )
        const child = spawn(
          process.execPath,
          [
            cli,
            'test',
            '--config',
            'apps/grid-e2e/playwright.config.ts',
            ...(process.argv.includes('--smoke')
              ? ['--grep', 'E01|E02|E06|E23']
              : []),
          ],
          {
            stdio: 'inherit',
            env: {
              ...process.env,
              QUARELLE_E2E_URL: server.resolvedUrls.local[0],
              QUARELLE_E2E_MODE: local ? 'local' : 'installed',
            },
          },
        )
        await new Promise((ok, fail) => {
          child.once('error', fail)
          child.once('exit', code =>
            code === 0
              ? ok()
              : fail(new Error('Playwright exited with ' + code)),
          )
        })
      }
    } finally {
      await server.close()
    }
  }
  console.log(
    'Standalone core + plugins + core-runtime + ui + plugins-runtime OK',
    archives,
  )
} finally {
  rmSync(app, { recursive: true, force: true })
}
