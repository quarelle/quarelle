// Reviewed module identifiers relative to libs (ADR 0423).
const primitives = new Set([
  'runtime/async/src/thenable',
  'runtime/diagnostics/src/logger',
  'runtime/dom/src/cssTime',
  'runtime/dom/src/physicalScroll',
  'runtime/icons/src/iconComponent',
  'runtime/messages/src/templates',
  'runtime/navigation/src/levelSnapshot',
  'runtime/numbers/src/decimal',
  'runtime/react/src/assignRef',
  'runtime/react/src/localeContext',
  'runtime/react/src/preloadable',
  'runtime/react/src/reactVersion',
  'runtime/react/src/useIsomorphicLayoutEffect',
  'runtime/react/src/useLatest',
  'runtime/react/src/useSyncExternalStore',
  'runtime/search/src/searchMatch',
  'ui/alert/src/Alert',
  'ui/alert/src/Alert.css',
  'ui/alert/src/AlertContext',
  'ui/alert/src/useAlertHeight',
  'ui/bubble/src/Bubble',
  'ui/bubble/src/Bubble.css',
  'ui/bubble/src/BubbleContext',
  'ui/button-states/src/appearance.css',
  'ui/button-states/src/useButtonStates',
  'ui/button-states/src/useErrorFlash',
  'ui/button/src/Button',
  'ui/button/src/Button.css',
  'ui/button/src/ButtonContext',
  'ui/checkbox/src/Checkbox.css',
  'ui/checkbox/src/CheckboxContext',
  'ui/checkbox/src/CheckboxView',
  'ui/composition/src/composition',
  'ui/field/src/control/Field',
  'ui/field/src/control/Field.css',
  'ui/field/src/control/FieldContext',
  'ui/field/src/control/FieldError.css',
  'ui/field/src/search/SearchField',
  'ui/field/src/search/SearchMatch',
  'ui/field/src/search/SearchMatch.css',
  'ui/field/src/text-area/TextAreaContext',
  'ui/icon-button/src/IconButton',
  'ui/icon-button/src/IconButton.css',
  'ui/icon-button/src/IconButtonContext',
  'ui/icon-button/src/bubbleLook',
  'ui/icon-button/src/iconReveal',
  'ui/icon-button/src/useActiveNameCheck',
  'ui/icons/src/EmptyStateIllustration',
  'ui/icons/src/emptyStateSvg',
  'ui/icons/src/loadErrorSvg',
  'ui/icons/src/uiIcons',
  'ui/list-item/src/ListItem',
  'ui/list-item/src/ListItem.css',
  'ui/locale/src/UiLocaleProvider',
  'ui/locale/src/messages',
  'ui/motion/src/animateUi',
  'ui/motion/src/usePresence',
  'ui/popup/src/items/ItemButton',
  'ui/popup/src/items/PopupGroup',
  'ui/popup/src/items/PopupGroup.css',
  'ui/popup/src/items/PopupItem',
  'ui/popup/src/items/PopupItem.css',
  'ui/popup/src/levels/NavigationItemContext',
  'ui/popup/src/levels/PopupLevels',
  'ui/popup/src/levels/PopupLevels.css',
  'ui/popup/src/levels/PopupNavItem',
  'ui/popup/src/levels/PopupNavItem.css',
  'ui/popup/src/menu/ActionMenu.css',
  'ui/popup/src/menu/MenuGroupLabelContext',
  'ui/popup/src/menu/MenuItemContentContext',
  'ui/popup/src/menu/MenuSurfaceContext',
  'ui/popup/src/panel/PopupPanel',
  'ui/popup/src/panel/usePanelBody',
  'ui/popup/src/popover/Popover',
  'ui/popup/src/popover/PopoverSurfaceContext',
  'ui/popup/src/results/PopupEmptyState',
  'ui/popup/src/results/PopupSearchResults',
  'ui/popup/src/results/PopupSkeletonRows',
  'ui/popup/src/results/PopupSkeletonRows.css',
  'ui/popup/src/scroll/scrollFade.css',
  'ui/popup/src/scroll/useScrollFade',
  'ui/popup/src/surface/Popup.css',
  'ui/popup/src/surface/PopupSurface',
  'ui/popup/src/surface/PortalLanguage',
  'ui/popup/src/surface/finalFocus',
  'ui/popup/src/surface/nestedPopup',
  'ui/popup/src/surface/usePopupExit',
  'ui/ring-states/src/ringStates.css',
  'ui/roles/src/useRoleComponent',
  'ui/skeleton/src/Skeleton',
  'ui/skeleton/src/Skeleton.css',
  'ui/skeleton/src/SkeletonContext',
  'ui/spinner/src/Spinner',
  'ui/stub/src/EmptyStateContext',
  'ui/stub/src/LoadMoreErrorContentContext',
  'ui/stub/src/States',
  'ui/stub/src/Stub',
  'ui/stub/src/Stub.css',
  'ui/styles/src/visuallyHidden.css',
  'ui/theme/src/portalContainer',
  'ui/theme/src/portalTheme',
  'ui/theme/src/theme.css',
  'ui/tooltip/src/Tooltip',
  'ui/tooltip/src/Tooltip.css',
  'ui/tooltip/src/TooltipContext',
  'ui/tooltip/src/TooltipImpl',
  'ui/tooltip/src/TooltipTrigger.css',
  'ui/tooltip/src/overflow',
  'ui/tooltip/src/placement',
  'ui/tooltip/src/tooltipIntent',
  'ui/tooltip/src/useClippedText',
])
const fields = new Set([
  'runtime/numbers/src/measure',
  'runtime/numbers/src/percent',
  'runtime/pagination/src/shouldLoadMore',
  'ui/button-states/src/index',
  'ui/calendar/src/Calendar',
  'ui/calendar/src/Calendar.css',
  'ui/calendar/src/calendarDates',
  'ui/calendar/src/calendarLocale',
  'ui/calendar/src/dateSegments',
  'ui/calendar/src/segments/Segments.css',
  'ui/calendar/src/segments/useSegmentEdit',
  'ui/calendar/src/segments/useSegmentValidation',
  'ui/calendar/src/time/TimeColumns.css',
  'ui/calendar/src/time/TimeField',
  'ui/calendar/src/timeValue',
  'ui/checkbox/src/Checkbox',
  'ui/field/src/layout/FieldLayout',
  'ui/field/src/layout/FieldLayout.css',
  'ui/field/src/layout/useFieldMessage',
  'ui/form/src/useCheckInput',
  'ui/form/src/useFieldForm',
  'ui/form/src/validation',
  'ui/list-box/src/CollectionStatus',
  'ui/list-box/src/ListBox',
  'ui/list-box/src/ListBox.css',
  'ui/list-box/src/ListBoxSkeleton',
  'ui/list-box/src/OptionRow',
  'ui/list-box/src/useListBoxRows',
  'ui/list-box/src/useLoadMore',
  'ui/popup/src/menu/MenuParts',
  'ui/popup/src/menu/MenuSections',
  'ui/popup/src/scroll/centerSelected',
  'ui/popup/src/surface/useTriggerWidth',
  'ui/radio/src/Radio',
  'ui/radio/src/Radio.css',
  'ui/radio/src/useRadioNavigation',
  'ui/segments/src/Segments',
  'ui/segments/src/Segments.css',
  'ui/select-trigger/src/SelectTrigger',
  'ui/select-trigger/src/SelectTrigger.css',
  'ui/selection-model/src/index',
  'ui/selection/src/SelectionFeedback',
  'ui/selection/src/SelectionFeedback.css',
  'ui/selection/src/collection',
  'ui/selection/src/groupKeys',
  'ui/selection/src/useCollectionPresentation',
])
for (const id of fields)
  if (primitives.has(id)) throw Error('Two owners: ' + id)
const policies = new Map([
  [
    'core-runtime',
    {
      files: primitives,
      entries: new Set(
        'index internal base baseMenu lucide panels support virtualizer ActionMenuStyles CheckboxStyles FieldStyles PopupGroupStyles PopupLevelsStyles PopupStyles RingStyles scrollFadeStyles visuallyHiddenStyles'.split(
          ' ',
        ),
      ),
      vendors: new Set([
        '@base-ui/react',
        '@base-ui/utils',
        '@floating-ui/core',
        '@floating-ui/dom',
        '@floating-ui/react-dom',
        '@floating-ui/utils',
        'clsx',
        'lucide-react',
      ]),
    },
  ],
  [
    'plugins-runtime',
    {
      files: fields,
      entries: new Set(
        'index runtime baseFields FieldLayoutStyles ListBoxStyles SegmentsStyles TimeFieldStyles'.split(
          ' ',
        ),
      ),
      vendors: new Set([
        'react-day-picker',
        'date-fns',
        '@date-fns/tz',
        'clsx',
      ]),
    },
  ],
])
export function isInternal(name: string) {
  return policies.has(name)
}
export function allowsEntry(name: string, file: string) {
  return (
    file.endsWith('.ts') &&
    policies.get(name)?.entries.has(file.slice(0, -3)) === true
  )
}
export function allowsExternal(name: string, file: string, spec: string) {
  if (name === 'core-runtime' && file === 'lucide.ts')
    return spec === 'lucide-react'
  const part = spec.replace(/^@base-ui\/react\//, '')
  if (part === spec) return false
  return (
    (name === 'core-runtime' &&
      ((file === 'base.ts' && ['popover', 'toolbar'].includes(part)) ||
        (file === 'baseMenu.ts' && part === 'menu'))) ||
    (name === 'plugins-runtime' &&
      file === 'baseFields.ts' &&
      [
        'checkbox',
        'combobox',
        'radio',
        'switch',
        'radio-group',
        'select',
      ].includes(part))
  )
}
function owns(name: string, id: string) {
  const key = id.replace(/\.(?:module|scoped)\.css$/, '.css')
  return policies.get(name)?.files.has(key) === true
}
// Declaration-only contracts are never valid JavaScript artifacts.
const typeContracts = new Set([
  'libs/ui/theme/src/themeTokens',
  'libs/ui/bubble/src/bubbleProps',
  'libs/ui/skeleton/src/skeletonProps',
  'libs/ui/popup/src/levels/navigationItemProps',
  'libs/ui/tooltip/src/tooltipProps',
  'libs/ui/checkbox/src/checkboxProps',
  'libs/ui/field/src/control/fieldProps',
  'libs/ui/field/src/text/textProps',
  'libs/ui/selection/src/choiceProps',
  'libs/ui/switch/src/switchProps',
])
export function allowsSource(name: string, file: string, source: string) {
  if (!allowsEntry(name, file)) return false
  if (
    name === 'core-runtime' &&
    file === 'support.ts' &&
    typeContracts.has(source)
  )
    return true
  if (file === 'virtualizer.ts')
    return /^libs\/runtime\/virtualization\/src\/tanstack-virtual\/(react-virtual|virtual-core)$/.test(
      source,
    )
  if (!source.startsWith('libs/')) return false
  const id = source.slice(5)
  return owns(
    name,
    id === 'ui/button-states/src' || id === 'ui/selection-model/src'
      ? id + '/index'
      : id,
  )
}
export function allowsArtifact(
  name: string,
  path: string,
  fieldFiles?: ReadonlySet<string>,
) {
  const policy = policies.get(name)
  if (!policy) return false
  if (name === 'core-runtime' && /^field-deps\/\d+\.js$/.test(path)) return true
  if (path.startsWith('node_modules/')) {
    const dependency = path
      .split('node_modules/')
      .at(-1)
      ?.match(/^(?:@[^/]+\/)?[^/]+/)?.[0]
    if (
      name === 'plugins-runtime' &&
      (dependency === '@base-ui/react' || dependency === '@base-ui/utils')
    )
      return fieldFiles?.has(path) === true
    return !!dependency && policy.vendors.has(dependency)
  }
  if (
    /^(ui|runtime)\//.test(path) &&
    !path.startsWith('runtime/virtualization/')
  )
    return owns(name, path.replace(/\.js$/, ''))
  if (path.startsWith('runtime/virtualization/'))
    return (
      name === 'core-runtime' &&
      /^runtime\/virtualization\/src\/tanstack-virtual\/(react-virtual|virtual-core)\/[^/]+\.js$/.test(
        path,
      )
    )
  return (
    ['no-style.js', '_virtual/_rolldown/runtime.js'].includes(path) ||
    (path.endsWith('.js') && policy.entries.has(path.slice(0, -3)))
  )
}
