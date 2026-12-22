/**
 * Общий слой (ADR 0166): утилиты в `util/`, код плагинов в `shared/`, тема и компоненты, которые
 * грид делит с плагинами, — в `ui/`; базы LB1 без рёбер между ядром и китом.
 * Запуск: npx vitest run --config vitest.node.config.ts sharedLayer
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

import { LAYER_EDGES } from './architecture.baseline'
import { edges, modules, sourceOf } from './importGraph'
import { ENTRY, exportNames } from './publicTypes'

const TYPES_TIMEOUT = 120_000

const paths = () => new Set(modules().map(module => module.path))

/** Пути, которых нет среди модулей `libs`. */
const missing = (expected: string[]) => {
  const all = paths()
  return expected.filter(path => !all.has(path))
}

/** Модули с таким именем файла в слоях, где их быть не должно. */
const strays = (names: string[], layers: string[]) =>
  modules()
    .filter(module => layers.includes(module.layer))
    .map(module => module.path)
    .filter(path => names.some(name => path.endsWith(`/${name}`)))

/** Экспорты `/ui` (ADR 0166, SH4): переезд кита их не меняет; один `Checkbox` вместо `SelectCheckbox` и `CheckMark` — ADR 0183, PK18. */
const UI_EXPORTS = [
  'ActiveProps',
  'Alert',
  'AlertProps',
  'Bubble',
  'BubbleProps',
  'Button',
  'ButtonProps',
  'Calendar',
  'CalendarProps',
  'CalendarRange',
  'Checkbox',
  'CheckboxGroup',
  'CheckboxGroupItemProps',
  'CheckboxGroupProps',
  'CheckboxProps',
  'Combobox',
  'ComboboxOption',
  'ComboboxProps',
  'DateField',
  'DateFieldProps',
  'DateRangeField',
  'DateRangeFieldProps',
  'DateTimeField',
  'DateTimeFieldProps',
  'DateTimeRange',
  'DateTimeRangeField',
  'DateTimeRangeFieldProps',
  'DecimalField',
  'DecimalFieldProps',
  'DerivedButtonProps',
  'EmptyState',
  'EmptyStateProps',
  'Field',
  'FieldError',
  'FieldErrorProps',
  'FieldProps',
  'Form',
  'FormProps',
  'IconButton',
  'IconButtonProps',
  'ListBox',
  'ListBoxOption',
  'ListBoxProps',
  'ListBoxSkeleton',
  'ListBoxSkeletonProps',
  'ListItem',
  'ListItemProps',
  'LoadErrorState',
  'LoadErrorStateProps',
  'Menu',
  'MenuCheckboxItemProps',
  'MenuContentProps',
  'MenuGroupProps',
  'MenuItemProps',
  'MenuProps',
  'MenuRadioGroupProps',
  'MenuRadioItemProps',
  'MenuSectionProps',
  'MenuTriggerProps',
  'NavigationItem',
  'NavigationItemProps',
  'NumberField',
  'NumberFieldProps',
  'NumericLocale',
  'OptionContent',
  'PanelStack',
  'PanelStackItemProps',
  'PanelStackPanelProps',
  'PanelStackProps',
  'PhoneField',
  'PhoneFieldProps',
  'Popover',
  'PopoverBodyProps',
  'PopoverCloseProps',
  'PopoverContentProps',
  'PopoverFooterProps',
  'PopoverHeaderProps',
  'PopoverProps',
  'PopoverTriggerProps',
  'PortalContainer',
  'RadioGroup',
  'RadioGroupItemProps',
  'RadioGroupProps',
  'SearchField',
  'SearchFieldProps',
  'SegmentOption',
  'SegmentedLinks',
  'SegmentedLinksProps',
  'Segments',
  'SegmentsProps',
  'Select',
  'SelectOption',
  'SelectProps',
  'SelectTrigger',
  'SelectTriggerProps',
  'Skeleton',
  'SkeletonProps',
  'Spinner',
  'SpinnerProps',
  'Stub',
  'StubProps',
  'Switch',
  'SwitchProps',
  'Tag',
  'TagGroup',
  'TagGroupProps',
  'TagItem',
  'TagProps',
  'TextArea',
  'TextAreaPopover',
  'TextAreaPopoverProps',
  'TextAreaProps',
  'TextField',
  'TextFieldProps',
  'TextLink',
  'TimeField',
  'TimeFieldLabels',
  'TimeFieldProps',
  'ToneProps',
  'Tooltip',
  'TooltipProps',
  'TooltipSide',
  'UiComponents',
  'UiLocaleProvider',
  'UiLocaleProviderProps',
  'UiMessages',
  'UiPortalProvider',
  'UiRoleProps',
  'UiThemeTokens',
  'ValueContent',
  'useNestedPopupRef',
  'useUiComponent',
  'useUiPortalContainer',
]

/** Разбор CSS-времени: суффикс `ms` у значения из стиля. */
const CSS_TIME_PARSE = /endsWith\(\s*['"]ms['"]\s*\)/

describe('общий слой (ADR 0166)', () => {
  it('standalone UI stories and tests use the kit theme and portal API', () => {
    const root = join(__dirname, '../../apps/storybook-ui/stories')
    const files = readdirSync(root, {
      recursive: true,
      withFileTypes: true,
    })
      .filter(file => file.isFile() && /\.(?:[jt]sx?|css|mdx)$/.test(file.name))
      .map(file => relative(root, join(file.parentPath, file.name)))
    expect(files.length).toBeGreaterThan(0)
    const gridTheme =
      /\b(?:DATA_GRID_THEME_CLASS|data-grid-theme|useGridPortalContainer)\b|\/lib\/grid\/theme\b/
    expect(
      files.filter(file =>
        gridTheme.test(readFileSync(join(root, file), 'utf8')),
      ),
    ).toEqual([])
  })

  function kitModules(
    runtimeOnly: boolean,
    entry = 'packages/ui/src/uiKit.ts',
  ) {
    const graph = new Map<string, ReturnType<typeof edges>>()
    for (const edge of edges()) {
      if (runtimeOnly && edge.typeOnly) continue
      const list = graph.get(edge.from.path) ?? []
      list.push(edge)
      graph.set(edge.from.path, list)
    }
    const reachable = new Set([entry])
    for (const file of reachable) {
      for (const { to } of graph.get(file) ?? []) {
        expect(['ui', 'util', 'vendor'], file + ' → ' + to.path).toContain(
          to.layer,
        )
        reachable.add(to.path)
      }
    }
    return reachable
  }

  it('UIKB32: the entire kit including types and lazy imports excludes the grid registry', () => {
    const files = kitModules(false)
    const role = 'libs/ui/alert/src/AlertContext.ts'
    expect(files).toContain(role)
    expect(files).toContain('libs/ui/tooltip/src/TooltipImpl.tsx')
    expect(files).not.toContain(
      'libs/grid/rendering/src/controls/components.tsx',
    )
    expect([...kitModules(true, role)]).toEqual([role])
  })

  it('UIKB29: collection status and empty searches resolve independent roles without the grid', () => {
    const retry = 'libs/ui/stub/src/LoadMoreErrorContentContext.ts'
    const empty = 'libs/ui/stub/src/EmptyStateContext.ts'
    for (const role of [retry, empty])
      expect([...kitModules(true, role)]).toEqual([role])
    for (const [entry, role] of [
      ['list-box/src/CollectionStatus', retry],
      ['list-box/src/ListBox', retry],
      ['select/src/Select', retry],
      ['combobox/src/Combobox', retry],
      ['popup/src/results/PopupEmptyState', empty],
      ['field/src/phone/PhoneField', empty],
    ] as const) {
      const files = kitModules(false, 'libs/ui/' + entry + '.tsx')
      expect(files, entry).toContain(role)
      expect(files, entry).not.toContain(
        'libs/grid/rendering/src/controls/components.tsx',
      )
      expect(files, entry).not.toContain(
        'libs/grid/rendering/src/controls/LoadMoreError/LoadMoreError.tsx',
      )
    }
  })

  it('UIKB26: Menu and its presentation roles are independent of the grid registry', () => {
    const menu = kitModules(false, 'libs/ui/popup/src/menu/Menu.tsx')
    expect(menu).toContain('libs/ui/popup/src/menu/MenuParts.tsx')
    expect(menu).not.toContain(
      'libs/grid/rendering/src/controls/components.tsx',
    )
    for (const role of ['MenuSurface', 'MenuGroupLabel', 'MenuItemContent']) {
      const path = 'libs/ui/popup/src/menu/' + role + 'Context.ts'
      expect(menu).toContain(path)
      expect([...kitModules(true, path)]).toEqual([path])
    }
  })

  it('UIKB23: the editor and panel read independent roles without loading grid components', () => {
    const graph = (entry: string) =>
      kitModules(true, 'libs/ui/' + entry + '.tsx')
    const field = graph('field/src/text-area/TextArea')
    const editor = graph('field/src/text-area-popover/TextAreaPopover')
    const panel = graph('popup/src/popover/Popover')
    const row = graph('popup/src/levels/PopupNavItem')
    for (const files of [field, editor, panel, row]) {
      expect(files).not.toContain(
        'libs/grid/rendering/src/controls/components.tsx',
      )
    }
    const area = 'libs/ui/field/src/text-area/TextAreaContext.ts'
    const surface = 'libs/ui/popup/src/popover/PopoverSurfaceContext.ts'
    expect(field).not.toContain(area)
    expect(panel).not.toContain(area)
    expect(editor).toContain(area)
    expect(editor).toContain(surface)
    expect(panel).toContain(surface)
    expect(row).toContain('libs/ui/popup/src/levels/NavigationItemContext.ts')
  })

  it('UIKB21: only the group resolves Checkbox, independently of the grid registry', () => {
    const role = 'libs/ui/checkbox/src/CheckboxContext.ts'
    const stock = kitModules(false, 'libs/ui/checkbox/src/Checkbox.tsx')
    const group = kitModules(false, 'libs/ui/checkbox/src/CheckboxGroup.tsx')
    expect(stock).not.toContain(role)
    expect(group).toContain(role)
    expect(stock).not.toContain(
      'libs/grid/rendering/src/controls/components.tsx',
    )
    expect(group).not.toContain(
      'libs/grid/rendering/src/controls/components.tsx',
    )
    expect([...kitModules(true, role)]).toEqual([role])
  })

  it('UIKB18: counts, hints and their consumers never import the grid registry', () => {
    for (const entry of [
      'bubble/src/Bubble',
      'tooltip/src/Tooltip',
      'button/src/Button',
      'icon-button/src/IconButton',
      'field/src/TextField',
      'tag/src/Tag',
      'stub/src/States',
    ]) {
      const files = kitModules(true, 'libs/ui/' + entry + '.tsx')
      expect(files, entry).not.toContain(
        'libs/grid/rendering/src/controls/components.tsx',
      )
      if (entry === 'bubble/src/Bubble') {
        expect(files).toContain('libs/ui/bubble/src/BubbleContext.ts')
        expect(files).not.toContain('libs/ui/tooltip/src/TooltipContext.ts')
      } else {
        expect(files, entry).toContain('libs/ui/tooltip/src/TooltipImpl.tsx')
        expect(files, entry).toContain('libs/ui/tooltip/src/TooltipContext.ts')
      }
    }
  })

  it('UIKB15: button roles are independent and UI consumers bypass the registry', () => {
    for (const role of ['Button', 'IconButton']) {
      const entry =
        'libs/ui/' +
        (role === 'Button' ? 'button' : 'icon-button') +
        '/src/' +
        role +
        'Context.ts'
      expect([...kitModules(true, entry)]).toEqual([entry])
    }
    expect(
      kitModules(false, 'libs/ui/roles/src/useRoleComponent.ts'),
    ).not.toContain('libs/grid/rendering/src/controls/components.tsx')
    for (const { path } of modules()) {
      if (!path.startsWith('libs/ui/') || !path.endsWith('.tsx')) continue
      expect(sourceOf(path), path).not.toMatch(
        /use(?:Optional)?UiComponent\(\s*['"](?:Icon)?Button['"]/,
      )
    }
  })

  it('UIKB12: Skeleton owns its context without importing the grid registry', () => {
    const files = kitModules(false, 'libs/ui/skeleton/src/Skeleton.tsx')
    expect(files).toContain('libs/ui/skeleton/src/SkeletonContext.ts')
    expect(files).not.toContain(
      'libs/grid/rendering/src/controls/components.tsx',
    )
  })

  it('UIKB1: the kit reaches only UI, leaf utilities and vendor modules', () => {
    expect(kitModules(false)).toContain('libs/ui/button/src/Button.tsx')
  })

  it('UIKB6: collection errors reach Stub without the table row or its styles', () => {
    const files = kitModules(false)
    expect(files).toContain('libs/ui/list-box/src/CollectionStatus.tsx')
    expect(files).toContain('libs/ui/stub/src/States.tsx')
    expect(
      [...files].filter(path =>
        path.startsWith('libs/grid/rendering/src/controls/LoadMoreError/'),
      ),
    ).toEqual([])
  })

  it('UIKB4: the kit loads shared icons without the table registry', () => {
    const files = kitModules(true)
    expect(files).toContain('libs/ui/icons/src/uiIcons.ts')
    expect(files).not.toContain(
      'libs/grid/rendering/src/icons/IconsContext.tsx',
    )
    expect(files).not.toContain('libs/grid/rendering/src/icons/SvgIcon.tsx')
    expect(files).not.toContain('libs/grid/rendering/src/tooltip/rowHint.ts')
    expect(sourceOf('libs/ui/icons/src/uiIcons.ts')).not.toMatch(
      /exportRowsAll|sortAsc|autosizeColumn|GridIcons/,
    )
  })

  it('UIKB3: Tooltip and IconButton do not query grid layout or load row commands', () => {
    const reachable = new Set([
      'libs/ui/tooltip/src/Tooltip.tsx',
      'libs/ui/icon-button/src/IconButton.tsx',
    ])
    // Placement runs in JavaScript. Theme selectors and type-only role
    // contracts have separate boundaries.
    const imports = edges().filter(
      edge => !edge.typeOnly && /\.tsx?$/.test(edge.to.path),
    )
    for (const file of reachable) {
      expect(sourceOf(file), file).not.toMatch(
        /\.data-grid__(?:head|body|footer|container)|\.(?:row|cell)__button|data-command-hint|data-qrl-grid/,
      )
      for (const { from, to } of imports)
        if (from.path === file) {
          expect(to.layer, to.path).not.toBe('grid')
          if (to.layer === 'ui') reachable.add(to.path)
        }
    }
    expect(reachable).toContain('libs/ui/tooltip/src/TooltipImpl.tsx')
  })

  it(
    'UIKB2: adapter roles belong to core and stay outside ui',
    () => {
      const gridOnly = new Set([
        'useUiComponent',
        'UiComponents',
        'UiRoleProps',
      ])
      expect(exportNames(ENTRY.ui).sort()).toEqual(
        UI_EXPORTS.filter(name => !gridOnly.has(name)),
      )
    },
    TYPES_TIMEOUT,
  )

  it('SH1: утилиты — в util/; разбор CSS-времени — одна функция, своих копий у грида и кита нет', () => {
    const utils = [
      'logger.ts',
      'useIsomorphicLayoutEffect.ts',
      'reactVersion.ts',
      'thenable.ts',
      'useLatest.ts',
      'oneCommit.ts',
      'timeSlice.ts',
      'useDebouncedCallback.ts',
      'cssTime.ts',
    ]
    expect(
      missing([
        'libs/runtime/diagnostics/src/logger.ts',
        'libs/runtime/react/src/useIsomorphicLayoutEffect.ts',
        'libs/runtime/react/src/reactVersion.ts',
        'libs/runtime/async/src/thenable.ts',
        'libs/runtime/react/src/useLatest.ts',
        'libs/runtime/react/src/oneCommit.ts',
        'libs/runtime/async/src/timeSlice.ts',
        'libs/runtime/react/src/useDebouncedCallback.ts',
        'libs/runtime/dom/src/cssTime.ts',
      ]),
    ).toEqual([])
    expect(strays(utils, ['core'])).toEqual([])
    const parsers = modules()
      .filter(module => CSS_TIME_PARSE.test(sourceOf(module.path)))
      .map(module => module.path)
    expect(parsers).toEqual(['libs/runtime/dom/src/cssTime.ts'])
  })

  it('SH2: модели строк — в shared/rowModels/, failedAttempts, rowMoves, serverAggregations и фильтрация с FilteredRowsCount — в shared/; в core/ и grid/ их нет; передача словаря строк — в core/', () => {
    const rowModels = [
      'expandedRowModel.ts',
      'filteredRowModel.ts',
      'idleRowModel.ts',
    ]
    const shared = ['failedAttempts.ts', 'rowMoves.ts', 'serverAggregations.ts']
    const filtering = ['filtering.ts', 'FilteredRowsCount.tsx']
    expect(
      missing([
        ...rowModels.map(name => `libs/plugins/row-models/src/${name}`),
        ...[
          'libs/plugins/action-feedback/src/failedAttempts.ts',
          'libs/plugins/row-moves/src/rowMoves.ts',
          'libs/plugins/aggregation/src/serverAggregations.ts',
        ],
        ...filtering.map(name => `libs/plugins/filtering/src/${name}`),
      ]),
    ).toEqual([])
    expect(
      strays([...rowModels, ...shared, ...filtering], ['core', 'grid']),
    ).toEqual([])
    // Словарь хранилища правят и модель ядра, и стадия фильтра (ADR 0200): ядро не импортирует shared/.
    expect(missing(['libs/grid/engine/src/rows/rowEngine/rowDict.ts'])).toEqual(
      [],
    )
  })

  it('SH3: тема таблицы в grid/theme, порталы в ui/theme; в базе LB1 нет рёбер ui → core и core → ui', () => {
    expect(
      missing([
        'libs/grid/rendering/src/theme/index.ts',
        'libs/grid/engine/src/rows/rowMotionTiming.ts',
        'libs/grid/rendering/src/theme/types.ts',
        'libs/ui/theme/src/portalTheme.ts',
        'libs/grid/rendering/src/theme/themeSource.tsx',
        'libs/ui/theme/src/portalContainer.tsx',
      ]),
    ).toEqual([])
    expect([
      ...strays(['themeSource.tsx'], ['core', 'ui']),
      ...strays(['rowMotionTiming.ts'], ['grid', 'ui']),
    ]).toEqual([])
    expect(
      strays(['portalTheme.ts', 'portalContainer.tsx'], ['core', 'grid']),
    ).toEqual([])
    expect(
      Object.keys(LAYER_EDGES).filter(edge =>
        /^lib\/(ui\/\S+ -> lib\/core|core\/\S+ -> lib\/ui)\//.test(edge),
      ),
    ).toEqual([])
  })

  it(
    'SH4: контролы размещены у владельцев, экспорты /ui соответствуют каталогу',
    () => {
      expect(
        missing([
          'libs/grid/rendering/src/ActionPlacement.tsx',
          'libs/grid/rendering/src/controls/cellControls/CellInvalid.tsx',
          'libs/plugins/status-indicators/src/controls/StatusBarCount.tsx',
          'libs/grid/rendering/src/controls/LoadMoreError/LoadMoreError.tsx',
          'libs/plugins/tree-lines/src/controls/TreeLinesLayer.tsx',
          'libs/grid/rendering/src/status-bar/compactStatusBar.ts',
          'libs/plugins/action-menu/src/controls/MenuItems.tsx',
          'libs/plugins/features/cell-selection/src/controls/FillFrame/FillFrame.tsx',
          'libs/plugins/features/cell-selection/src/controls/SelectionHandle/SelectionHandle.tsx',
        ]),
      ).toEqual([])
      expect(
        strays(
          [
            'ActionPlacement.tsx',
            'CellInvalid.tsx',
            'StatusBarCount.tsx',
            'LoadMoreError.tsx',
            'TreeLinesLayer.tsx',
          ],
          ['ui'],
        ),
      ).toEqual([])
      expect(
        Object.keys(LAYER_EDGES).filter(edge =>
          /^lib\/(plugins|shared)\/\S+ -> lib\/grid\//.test(edge),
        ),
      ).toEqual([])
      const rootExports = exportNames(ENTRY.index)
      expect(rootExports).not.toContain('DATA_GRID_THEME_CLASS')
      expect(rootExports).not.toContain('DEFAULT_ICONS')
      expect(rootExports).toEqual(
        expect.arrayContaining([
          'useUiComponent',
          'UiComponents',
          'UiRoleProps',
        ]),
      )
    },
    TYPES_TIMEOUT,
  )
})
