import { strict as assert } from 'node:assert'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

import { packageNames } from '../../tools/workspace/workspacePackages.ts'
import ts from 'typescript'
import { createElement, useContext } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

// Each emitted module has exactly one owner in the five-package graph.
function artifact(path) {
  const owners = packageNames
    .map(name => resolve('packages', name, 'dist', path))
    .filter(file => existsSync(file))
  assert.equal(
    owners.length,
    1,
    'Expected one owner of ' + path + ': ' + owners.join(', '),
  )
  return owners[0]
}

const tooltip = 'ui/tooltip/src/Tooltip'
const independent = new Map([
  ['ui/skeleton/src/Skeleton', 'UIKB12'],
  [tooltip, 'UIKB18'],
  ['ui/bubble/src/Bubble', 'UIKB18'],
  ['ui/button/src/Button', 'UIKB18'],
  ['ui/icon-button/src/IconButton', 'UIKB18'],
  ['ui/field/src/TextField', 'UIKB18'],
  ['ui/tag/src/Tag', 'UIKB18'],
  ['ui/stub/src/States', 'UIKB18'],
  ['ui/checkbox/src/Checkbox', 'UIKB21'],
  ['ui/checkbox/src/CheckboxGroup', 'UIKB21'],
  ['ui/field/src/text-area/TextArea', 'UIKB23'],
  ['ui/field/src/text-area-popover/TextAreaPopover', 'UIKB23'],
  ['ui/popup/src/popover/Popover', 'UIKB23'],
  ['ui/popup/src/levels/PopupNavItem', 'UIKB23'],
  ['ui/popup/src/menu/Menu', 'UIKB26'],
  ['ui/popup/src/menu/MenuParts', 'UIKB26'],
  ['ui/list-box/src/CollectionStatus', 'UIKB29'],
  ['ui/list-box/src/ListBox', 'UIKB29'],
  ['ui/select/src/Select', 'UIKB29'],
  ['ui/combobox/src/Combobox', 'UIKB29'],
  ['ui/popup/src/results/PopupEmptyState', 'UIKB29'],
  ['ui/field/src/phone/PhoneField', 'UIKB29'],
])

// UIKB1. Follow literal imports, including lazy modules and inferred import() types.
function checkGraph(dist, entry, suffix) {
  const declarations = suffix.startsWith('.d.')
  const check = entry === 'uiKit' ? 'UIKB32' : independent.get(entry)
  const files = new Set([
    entry === 'uiKit'
      ? resolve(dist, 'packages/ui/src', entry + suffix)
      : artifact(entry + suffix),
  ])
  for (const file of files) {
    const source = readFileSync(file, 'utf8')
    if (
      check &&
      (file
        .replaceAll('\\', '/')
        .endsWith('/grid/rendering/src/controls/components' + suffix) ||
        source.includes('StatusBarCount'))
    )
      throw new Error(
        check + ': role registry in ' + entry + ' via ' + relative(dist, file),
      )
    if (
      entry === 'uiKit' &&
      (/[\\/]ui[\\/]load-more-error[\\/]/.test(file) ||
        /data-load-error-row|--qrl-load-more-viewport/.test(source))
    )
      throw new Error('UIKB6: table error row in ' + relative(dist, file))
    if (
      entry === 'uiKit' &&
      (/[\\/]icons[\\/]IconsContext\./.test(file) ||
        /\b(?:exportRowsAll|autosizeAllColumns)\b/.test(source))
    )
      throw new Error('UIKB4: table icons in ' + relative(dist, file))
    if (
      entry === tooltip &&
      /\.data-grid__(?:head|body|footer|container)|\.(?:row|cell)__button|data-command-hint|data-qrl-grid/.test(
        source,
      )
    )
      throw new Error('UIKB3: grid layout in ' + relative(dist, file))
    for (const { fileName } of ts.preProcessFile(source, true, true)
      .importedFiles) {
      // CHCT1, DAYI1, PHF11 also apply to the grid-specific declarations.
      if (
        declarations &&
        /(?:^|\/)(?:@base-ui|@daypicker|@maskito|country-flag-icons|libphonenumber-js|intl-tel-input|lucide-react)(?:\/|$)/.test(
          fileName,
        )
      )
        throw new Error(`${file} exposes ${fileName} through ${entry}`)
      const local = fileName.startsWith('.')
      const target = resolve(
        dirname(file),
        declarations ? fileName.replace(/\.c?js$/, '') + suffix : fileName,
      )
      if (entry === 'uiKit') {
        const allowed = local
          ? /^(?:ui|runtime|_virtual\/_rolldown|node_modules(?!\/(?:@dnd-kit|@tanstack\/(?:react-)?table[^/]*)(?:\/|$)))\//.test(
              relative(dist, target)
                .replaceAll('\\', '/')
                .replace(/^libs\//, ''),
            )
          : /^@quarelle\/(?:core|plugins)-runtime(?:\/|$)/.test(fileName) ||
            fileName === '#qrl-theme' ||
            /^react(?:-dom)?(?:\/|$)/.test(fileName) ||
            /^#qrl-css\/ui\/.+\.css$/.test(fileName)
        if (!allowed)
          throw new Error(`UIKB1: ${relative(dist, file)} → ${fileName}`)
      }
      if (local && !(declarations && fileName.endsWith('.css')))
        files.add(target)
    }
  }
  if (entry === tooltip) {
    assert(
      files.has(artifact('ui/tooltip/src/TooltipImpl' + suffix)),
      'UIKB18: lazy surface missing from graph',
    )
    assert(
      files.has(artifact('ui/tooltip/src/TooltipContext' + suffix)),
      'UIKB18: Tooltip context missing',
    )
  }
  console.log(`${check ?? 'UIKB1'}: ${entry}${suffix} · ${files.size} modules`)
}

export async function checkUiKit() {
  const dist = resolve('packages/ui/dist')
  checkGraph(dist, 'uiKit', '.js')
  checkGraph(resolve(dist, 'types'), 'uiKit', '.d.ts')
  for (const entry of independent.keys()) checkGraph(dist, entry, '.js')
  const require = createRequire(import.meta.url)
  for (const ext of ['import', 'require']) {
    const load = name => {
      const file =
        name === 'uiKit' || name === 'index'
          ? resolve(
              dist,
              name === 'uiKit' ? 'packages/ui/src' : '',
              name + '.js',
            )
          : artifact(name + '.js')
      return ext === 'import' ? import(pathToFileURL(file).href) : require(file)
    }
    const kit = await load('uiKit')
    const ui = await load('index')
    const { useUiComponent } = await load(
      'grid/rendering/src/controls/components',
    )
    for (const [path, id] of Object.entries({
      'button/src/Button': 'UIKB15',
      'icon-button/src/IconButton': 'UIKB15',
      'bubble/src/Bubble': 'UIKB18',
      'tooltip/src/Tooltip': 'UIKB18',
      'checkbox/src/Checkbox': 'UIKB21',
      'field/src/control/Field': 'UIKB23',
      'field/src/text-area/TextArea': 'UIKB23',
      'popup/src/popover/PopoverSurface': 'UIKB23',
      'popup/src/levels/NavigationItem': 'UIKB23',
      'popup/src/menu/MenuSurface': 'UIKB26',
      'popup/src/menu/MenuGroupLabel': 'UIKB26',
      'popup/src/menu/MenuItemContent': 'UIKB26',
      'alert/src/Alert': 'UIKB32',
      'stub/src/EmptyState': 'UIKB29',
      'stub/src/LoadMoreErrorContent': 'UIKB29',
    })) {
      const file = artifact(`ui/${path}Context.js`)
      const imports = ts.preProcessFile(
        readFileSync(file, 'utf8'),
        true,
        true,
      ).importedFiles
      assert.deepEqual(
        imports.map(item => item.fileName),
        ['react'],
        id + ': ' + file,
      )
    }
    // The grid owns these providers. The app consumes them via /ui, including
    // when the app has supplied the outer locale and message overrides.
    const { GridLocaleProvider } = await load(
      'grid/rendering/src/GridLocaleProvider',
    )
    const { useUiLocale } = await load('ui/locale/src/UiLocaleProvider')
    const { PortalContainerProvider } = await load(
      'ui/theme/src/portalContainer',
    )
    const { NestedPopupsProvider } = await load(
      'ui/popup/src/surface/nestedPopup',
    )
    const host = { current: null }
    const roots = new Set()
    const messages = { clearField: 'Clear from app' }
    function InfrastructureProbe() {
      const locale = useUiLocale()
      assert.equal(locale.locale, 'ru-RU')
      assert.equal(locale.lang, 'fr')
      assert.equal(locale.dateLocale, 'en-GB')
      assert.equal(locale.timeZone, 'Europe/Paris')
      assert.equal(locale.messages.clearField, messages.clearField)
      assert.equal(ui.useUiPortalContainer(), host)
      const register = ui.useNestedPopupRef()
      const node = {}
      register(node)
      assert.ok(roots.has(node), 'UIKB2: nested popup in ' + ext)
      register(null)
      assert.equal(roots.size, 0)
      return null
    }
    renderToStaticMarkup(
      createElement(
        ui.UiLocaleProvider,
        { locale: 'en-US', messages },
        createElement(
          GridLocaleProvider,
          {
            lang: 'fr',
            locale: 'ru-RU',
            dateLocale: 'en-GB',
            timeZone: 'Europe/Paris',
            labels: {},
          },
          createElement(
            PortalContainerProvider,
            { value: host },
            createElement(
              NestedPopupsProvider,
              { value: roots },
              createElement(InfrastructureProbe),
            ),
          ),
        ),
      ),
    )
    const { UiComponentsProvider } = await load(
      'grid/rendering/src/controls/components',
    )
    const { EmptyStateContext } = await load('ui/stub/src/EmptyStateContext')
    const { LoadMoreErrorContentContext } = await load(
      'ui/stub/src/LoadMoreErrorContentContext',
    )
    const { MenuSurfaceContext } = await load(
      'ui/popup/src/menu/MenuSurfaceContext',
    )
    const { MenuGroupLabelContext } = await load(
      'ui/popup/src/menu/MenuGroupLabelContext',
    )
    const { MenuItemContentContext } = await load(
      'ui/popup/src/menu/MenuItemContentContext',
    )
    const { TooltipContext } = await load('ui/tooltip/src/TooltipContext')
    const { FieldContext } = await load('ui/field/src/control/FieldContext')
    const { TextAreaContext } = await load(
      'ui/field/src/text-area/TextAreaContext',
    )
    const { PopoverSurfaceContext } = await load(
      'ui/popup/src/popover/PopoverSurfaceContext',
    )
    const { NavigationItemContext } = await load(
      'ui/popup/src/levels/NavigationItemContext',
    )
    const components = {
      Alert: props =>
        createElement(
          'section',
          { 'data-alert-adapter': '' },
          createElement(kit.Alert, props),
        ),
      Skeleton: () => createElement('span', { 'data-adapter': '' }),
      Button: () => createElement('span', { 'data-retry-adapter': '' }),
      IconButton: () => createElement('span', { 'data-remove-adapter': '' }),
      Bubble: () => createElement('span', { 'data-bubble-adapter': '' }),
      Tooltip: () => null,
      Field: () => null,
      TextArea: () => null,
      PopoverSurface: () => null,
      NavigationItem: () => null,
      MenuSurface: () => null,
      MenuGroupLabel: () => null,
      MenuItemContent: () => null,
      EmptyState: () => null,
      LoadMoreErrorContent: () => null,
      Checkbox: () => createElement('span', { 'data-checkbox-adapter': '' }),
    }
    function RoleProbe({ role }) {
      assert.equal(
        useUiComponent(role, null),
        components[role],
        'UIKB2: ' + role + ' in ' + ext,
      )
      return null
    }
    function ContextProbe() {
      assert.equal(
        useContext(EmptyStateContext),
        components.EmptyState,
        'UIKB30: EmptyState in ' + ext,
      )
      assert.equal(
        useContext(LoadMoreErrorContentContext),
        components.LoadMoreErrorContent,
        'UIKB30: LoadMoreErrorContent in ' + ext,
      )
      assert.equal(
        useContext(MenuSurfaceContext),
        components.MenuSurface,
        'UIKB27: MenuSurface in ' + ext,
      )
      assert.equal(
        useContext(MenuGroupLabelContext),
        components.MenuGroupLabel,
        'UIKB27: MenuGroupLabel in ' + ext,
      )
      assert.equal(
        useContext(MenuItemContentContext),
        components.MenuItemContent,
        'UIKB27: MenuItemContent in ' + ext,
      )
      assert.equal(
        useContext(FieldContext),
        components.Field,
        'Field in ' + ext,
      )
      assert.equal(
        useContext(TextAreaContext),
        components.TextArea,
        'UIKB24: TextArea in ' + ext,
      )
      assert.equal(
        useContext(PopoverSurfaceContext),
        components.PopoverSurface,
        'UIKB24: PopoverSurface in ' + ext,
      )
      assert.equal(
        useContext(NavigationItemContext),
        components.NavigationItem,
        'UIKB24: NavigationItem in ' + ext,
      )
      assert.equal(
        useContext(TooltipContext),
        components.Tooltip,
        'UIKB19: shared Tooltip context in ' + ext,
      )
      return null
    }
    const markup = renderToStaticMarkup(
      createElement(
        UiComponentsProvider,
        { components },
        createElement(kit.Alert, { title: 'Notice' }),
        createElement(kit.Skeleton),
        createElement(kit.Bubble, null, 2),
        createElement(ContextProbe),
        ...Object.keys(components).map(role =>
          createElement(RoleProbe, { key: role, role }),
        ),
        createElement(kit.Checkbox, { checked: false, label: 'Standalone' }),
        createElement(
          kit.CheckboxGroup,
          { 'aria-label': 'Sources' },
          createElement(
            kit.CheckboxGroup.Item,
            { value: 'archive' },
            'Archive',
          ),
        ),
        createElement(kit.LoadErrorState, {
          title: 'Offline',
          retryLabel: 'Retry',
          onRetry() {},
        }),
        createElement(kit.Tag, { onRemove() {} }, 'Report'),
      ),
    )
    assert.match(
      markup,
      /data-alert-adapter[^]*?>Notice<\/span>/,
      'UIKB33: delegated Alert in ' + ext,
    )
    assert.match(
      markup,
      /data-adapter/,
      'UIKB13: shared Skeleton context in ' + ext,
    )
    assert.match(
      markup,
      /data-retry-adapter/,
      'UIKB16: shared Button context in ' + ext,
    )
    assert.match(
      markup,
      /data-remove-adapter/,
      'UIKB16: shared IconButton context in ' + ext,
    )
    assert.match(
      markup,
      /data-bubble-adapter/,
      'UIKB19: shared Bubble context in ' + ext,
    )
    assert.equal(
      markup.match(/data-checkbox-adapter/g)?.length,
      1,
      'UIKB22: only CheckboxGroup resolves the adapter in ' + ext,
    )
    assert.deepEqual(
      Object.keys(ui).sort(),
      Object.keys(kit).sort(),
      'UIKB2: /ui exports',
    )
    for (const name of Object.keys(kit))
      assert.equal(ui[name], kit[name], 'UIKB2: ' + name)
  }
}
