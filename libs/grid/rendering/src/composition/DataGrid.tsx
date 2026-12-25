import { bodyEventTarget } from '../body/bodyEventTarget'
import { declareLazyWidget } from '../../../engine/src/navigation/widgetNavigation'
import { CommandPlacementContext } from '../tooltip/rowHint'
import { commandPlacement } from '../tooltip/commandPlacement'
import { GridLocaleProvider } from '../GridLocaleProvider'
// Корневой DataGrid: реактивность через table.atoms/store (useTableState/useSlice
// в компонентах). Стейт-снимки (isResizingColumns/rowDragging) читаются реактивно
// из общего store.
import { reportAction } from '../../../engine/src/diagnostics/debugActions'
import { getDisplayColumns } from '../../../engine/src/columns/displayColumns'
import {
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  memo,
  startTransition,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { isIncremental } from '../../../engine/src/virtualization/windowPortions'
import { markGridPending } from '../../../engine/src/scroll/viewport'

import clsx from 'clsx'

import {
  FastScrollProvider,
  useFastScroll,
} from '../../../engine/src/viewport/fastScroll'
import { useRowSourceWindow } from '../../../engine/src/scroll/rowSourceWindow'
import { bodyEdgeCount } from '../../../engine/src/rows/bodyEdges'
import { clampBodyHeight } from '../../../engine/src/viewport/scrollHeightLimit'
import {
  scrollLayer,
  useScrollStretch,
} from '../../../engine/src/viewport/scrollStretch'
import {
  bodyEventHandlers,
  RootHooks,
  themeAttrsOf,
} from '../../../engine/src/extensions/bodyContributions'
import {
  KeyboardNavigationContext,
  useKeyboardNavigationGrid,
} from '../../../engine/src/navigation/keyboardNavigation'
import { trackInputModality } from '../../../engine/src/input/inputModality'
import { trackStickyGeometry } from '../../../engine/src/viewport/stickyGeometry'
import { trackTouchedCell } from '../../../engine/src/touchedCell'
import {
  RowRevealContext,
  createRowReveal,
  trackRowReveal,
} from '../body/rowReveal'
import { OverflowTooltip } from '../OverflowTooltip'
import { Shortcuts } from '../settings/Shortcuts/Shortcuts'
import { DATA_GRID_THEME_CLASS, contrastAttribute, ThemeScope } from '../theme'
import {
  DEFAULT_LOCALE,
  resolveLabels,
  unknownTableLabelKeys,
  type LabelDictionary,
  type LabelSet,
} from '../../../engine/src/localization'
import { logWarn } from '../../../../runtime/diagnostics/src/logger'
import { LiveRegion } from '../LiveRegion'
import { EmptyStub } from '../loading/stubs/EmptyStub'
import {
  type StubContext,
  dataColumnsOf,
  resolveStub,
  stubEntriesOf,
} from '../../../engine/src/stubs'
import {
  NO_RENDER_VERSION,
  PluginRenderVersionContext,
} from '../../../engine/src/renderVersion'
import { usePageChange } from '../../../engine/src/navigation/pagination'
import { IconsProvider } from '../icons'
import { LinearProgress } from '../controls/LinearProgress'
import { LoadErrorBanner } from '../loading/loadError/LoadError'
import {
  PendingActionBanner,
  cancelServerPending,
} from '../loading/loadError/PendingActionBanner'
import { GridNoticeBanner } from '../loading/loadError/GridNoticeBanner'
import { useLoadError } from '../loading/loadError/useLoadError'
import { hasLoadError } from '../../../engine/src/loadError'
import {
  isSkeletonShown,
  showColumnControlSkeleton,
} from '../../../engine/src/rows/skeletonOptions'
import {
  dismissServerActionError,
  serverActionReason,
  type ServerActionStatus,
} from '../../../engine/src/actions/serverActions'
import { useLoadingDisplay } from '../loading/useLoadingDisplay'
import type { Column, Row, Table } from '../../../types/src'
import { commonOptionsOf } from '../../../engine/src/assembly/commonFeature'
import {
  columnDragActiveIdOf,
  isNearAutoScrollEdge,
  rowDragSessionOf,
} from '../../../engine/src/dragSession'
import type { RenderSlots } from '../../../engine/src/assembly/createSlots'
import { PortalContainerProvider } from '../../../../ui/theme/src/portalContainer'
import { UiComponentsProvider } from '../controls/components'
import {
  shallowEqual,
  useTableState,
} from '../../../engine/src/state/reactivity'
import { cancelColumnResize } from '../../../engine/src/actions/cancelInteraction'
import {
  countPanelSlots,
  resolvePanelVisible,
} from '../../../engine/src/panels/panels'
import {
  viewSettingsShown,
  openableSettingsSection,
} from '../../../engine/src/panels/viewSettings'
import {
  useColumnVirtualizer,
  useColumnVirtualizerScroll,
  useRowVirtualizer,
} from '../../../engine/src/virtualization'
import { useScrollViewport } from '../../../engine/src/scroll/viewport'
import { useDragPointerY } from '../useDragPointerY'
import { columnShiftVars } from '../viewport/columnSizes'
import { DataGridTable } from './DataGridTable'
import { rowsGetterOf } from '../body/rowsGetter'
import { CustomPanel } from '../CustomPanel'
import { StatusBar } from '../status-bar/StatusBar'
import {
  getTableHeight,
  initialSkeletonBodyHeight,
} from '../viewport/getTableHeight'
import { useScrollbarWidthVar } from '../viewport/useScrollbarWidthVar'
import { useFlexColumns } from '../viewport/useFlexColumns'
import { usePendingWave, useSkeletonWave } from '../loading/useSkeletonWave'
import {
  dismissTableActionFailure,
  hasWaveTargets,
  tableActionFailure,
  tableActionPending,
} from '../../../engine/src/actions/headerActions/actionStatus'
import type { ActionStatus } from '../../../engine/src/actions/headerActions/actionStatusSlice'
import { useRowHeights } from '../viewport/useRowHeights'
import { useHeadLevelHeights } from '../../../engine/src/columns/headSizes'
import { useControlColumnSizes } from '../viewport/useControlColumnSizes'
import { ScrollingAttribute } from '../ScrollingAttribute'
import { PinnedEdgesAttribute } from '../PinnedEdgesAttribute'
import type { DataGridProps } from '../dataGridTypes'

import dataGridStyles from './DataGrid/DataGrid.module.css'
// Токены темы (`.data-grid-theme`: --qrl-ref/sys/comp, light/dark) как ГЛОБАЛЬНЫЙ
// (не-модульный) CSS side-effect отсюда — чтобы классы шиппились не захешированными.
import '../../../../ui/theme/src/theme.css'
import '../gridTheme.css'
import { preloadable } from '../../../../runtime/react/src/preloadable'
import { useIsomorphicLayoutEffect } from '../../../../runtime/react/src/useIsomorphicLayoutEffect'

// Base UI Toolbar — около 6.5 KB gzip; грузим, только когда тулбар показывается.
const NO_ROWS: Row<any, any>[] = []

const Toolbar = preloadable(() =>
  import('../toolbar/Toolbar').then(module => module.Toolbar),
)
export const preloadGridToolbar = Toolbar.load

/**
 * Контейнер прокрутки при `keyboardNavigation` вне порядка Tab (KN32) и фокус не держит:
 * клик по пустому месту, как и без `tabindex`, оставляет фокус в `body` (IS12).
 */
const releaseContainerFocus = (event: FocusEvent<HTMLDivElement>) => {
  if (event.target === event.currentTarget) event.currentTarget.blur()
}

function localeSettingsOf(table: unknown) {
  const {
    lang = 'en',
    locale = DEFAULT_LOCALE,
    dateLocale,
    timeZone,
  } = commonOptionsOf(table)
  return { lang, locale, dateLocale, timeZone }
}

const DataGridView = <D extends LabelDictionary = LabelDictionary>({
  table: tableProp,
  toolbar: CustomToolbar,
  statusBar: CustomStatusBar,
  onOpenShortcuts,
  height = '100%',
  maxHeight = '100%',
  stubs,
  colorMode = 'auto',
  contrast = 'auto',
  icons,
  localization,
  className,
  themeClassName,
  style,
}: DataGridProps<D>) => {
  const table = tableProp as unknown as Table<any, any>
  const options = commonOptionsOf(table)
  const { lang, locale, dateLocale, timeZone } = localeSettingsOf(table)
  // Реактивная подписка корня на СТРУКТУРНЫЕ срезы (всё, кроме rowSelection): смена
  // выбора строк не перестраивает раскладку/модель — её несут сами строки и чекбоксы
  // (useSelector в компонентах), поэтому корню на неё ре-рендериться незачем. Прочие
  // срезы (пиннинг/порядок/сортировка/группировка/раскрытие/размеры…) меняют шапку/
  // тело/модель — на них корень ре-рендерится (shallow по top-level ключам). Вспышки читают
  // ячейки, строки, шапка и футер своими подписками: тик потока не будит корень (ADR 0221, VC18).
  const state = useTableState(table, s => {
    const {
      rowSelection: _rowSelection,
      cellSelection: _cellSelection,
      keyboardNavigation: _keyboardNavigation,
      serverAction: _serverAction,
      flashes: _flashes,
      ...rest
    } = s as unknown as Record<string, unknown>
    return rest
  }) as Record<string, any>
  // Серверное действие (ADR 0116): корню — только ожидание и отказ, не смена причины.
  const serverAction = useTableState(table, s => {
    const status = (s as { serverAction?: ServerActionStatus }).serverAction
    return { pending: !!status?.pending, failed: status?.failed }
  })

  // Массив строк — для дерева, линий, движения и места броска в теле, если список загружен
  // целиком; строки тела и их число — у источника (ADR 0138).
  const rowSource = table.getRowSource()
  const rows = (rowSource.rows?.() ?? NO_ROWS) as Row<any, any>[]
  // Компонентам ниже — геттером: dev-журнал React обошёл бы массив строк (ADR 0199, MS12).
  const getRows = rowsGetterOf(rows)
  const rowCount = rowSource.count() + bodyEdgeCount(table)

  const labels = useMemo(
    () => resolveLabels(localization, locale, lang),
    [localization, locale, lang],
  )
  const loading = options.loading
  const initialLoading = loading === 'initial'
  // Ожидание серверного действия — то же свечение обновления без пропа (ADR 0116, §3); окно
  // новой выборки серверной модели строк — тоже (ADR 0138, §6).
  // Действие меню над всей таблицей (ADR 0155, §2): свечение и плашка, как у серверного.
  const tableAction = useTableState(table, s => {
    const status = (s as { actionStatus?: ActionStatus }).actionStatus
    return {
      pending: tableActionPending(status),
      failure: tableActionFailure(status),
    }
  })
  const refreshLoading =
    loading === 'refresh' ||
    !!serverAction.pending ||
    tableAction.pending ||
    !!rowSource.refreshing?.()
  // Отказ серверного действия — та же плашка; ошибка приложения главнее (ADR 0116, §5).
  const appError = options.loadError
  const appFailed = hasLoadError(appError)
  const { failed } = serverAction
  const actionError = useMemo(
    () => failed && { message: serverActionReason(failed, labels) },
    [failed, labels],
  )
  const menuFailure = tableAction.failure
  const menuError = useMemo(
    () =>
      menuFailure && {
        message:
          menuFailure.entry.reason?.(labels) ?? labels.actionFailedFallback,
      },
    [menuFailure, labels],
  )
  // Отказ источника, когда не загружено ничего (серверная модель, ADR 0138, §11).
  const listError = appFailed ? undefined : rowSource.loadError?.()
  // Отказ загрузки (ADR 0096): с данными — плашка и красный свет, без них — заглушка.
  const loadError = useLoadError({
    table,
    error: appFailed ? appError : (listError ?? actionError ?? menuError),
    sourceReason: listError?.reason,
    onRetry: appFailed
      ? options.onRetry
      : (listError?.retry ?? failed?.retry ?? menuFailure?.entry.retry),
    loading: initialLoading || refreshLoading,
    // Отказ действия — всегда плашка: прежние данные на месте, пусть их и нет.
    hasRows:
      !listError &&
      (rowCount > 0 || (!appFailed && (!!failed || !!menuFailure))),
    // Отказ копирования, вставки и предела записи — не обновления данных: свой заголовок (ADR 0146, §4; ADR 0223).
    title:
      !appFailed && !listError && failed?.kind === 'copy'
        ? labels.serverActionFailedCopy
        : !appFailed && !listError && failed?.kind === 'paste'
          ? labels.serverActionFailedPaste
          : !appFailed && !listError && failed?.kind === 'write'
            ? labels.serverActionFailedWrite
            : !appFailed && !listError && !failed && menuFailure?.entry.name
              ? labels.actionsFailed(menuFailure.entry.name(labels))
              : undefined,
  })

  // Скелет первой загрузки — строго по флагу приложения (ADR 0060, §5); отказ без строк
  // главнее. Тот же расчёт видят компоненты слотов (SL21).
  const showSkeleton = isSkeletonShown(table)

  // Заглушка пустой таблицы — первая по приоритету запись реестра (ADR 0123); скелет
  // главнее любой. `grid` встаёт вместо таблицы, `body` — под шапкой.
  const stubContext: StubContext = {
    table,
    rowCount,
    loadError: {
      shown: loadError.stubShown,
      error: options.loadError,
      reason: loadError.reason,
      retry: loadError.retry,
      pending: loadError.pending,
    },
  }
  const activeStub = showSkeleton
    ? undefined
    : resolveStub(stubEntriesOf(table), stubContext)
  const nextGridStub = activeStub?.placement === 'grid' ? activeStub : undefined
  // Возвращение из заглушки монтирует всю таблицу, как первый рендер (ADR 0203).
  const deferGrid = isIncremental(table) && !showSkeleton
  const deferredGridStub = useDeferredValue(
    deferGrid ? nextGridStub : undefined,
  )
  const gridStub = nextGridStub ?? (deferGrid ? deferredGridStub : undefined)
  const bodyStub = activeStub?.placement === 'body' ? activeStub : undefined
  // Заглушка остаётся до перехода React. Раскладку колонок строим при открытии таблицы.
  const headerGroups = gridStub ? [] : table.getHeaderGroups()
  // Индексы окна колонок относятся к порядку показа, включая закреплённые края.
  const leafColumns: Column<any, any, unknown>[] = gridStub
    ? []
    : getDisplayColumns<Column<any, any, unknown>>(table as never).columns

  const isResizingColumns: false | string =
    state.columnResizing?.isResizingColumn ?? false
  // Колонку убрали или скрыли посреди протяжки — отмена с `unavailable` (ADR 0040,
  // SS15): шапка на время протяжки заморожена и сама этого не увидит.
  const resizeLost =
    isResizingColumns !== false &&
    !leafColumns.some(column => column.id === isResizingColumns)
  useIsomorphicLayoutEffect(() => {
    if (resizeLost) {
      cancelColumnResize(table, 'unavailable')
    }
  }, [resizeLost, table])
  const rowDragging = rowDragSessionOf(state)

  const enableOverflowTooltip = options.enableOverflowTooltip !== false
  const renderVersion = options.pluginRenderVersion ?? NO_RENDER_VERSION
  // Панели включают слоты плагинов; флаг их переопределяет (ADR 0046).
  const renderSlots = (table.getRenderSlots as () => RenderSlots | undefined)()
  const statusBarSlot = renderSlots?.statusBarSlot ?? []
  const enableToolbar = resolvePanelVisible(
    options.enableToolbar,
    CustomToolbar
      ? 1
      : (renderSlots?.toolbarSlot.length ?? 0) +
          (viewSettingsShown(table) ? 1 : 0),
  )
  const hasStatusBar = resolvePanelVisible(
    options.enableStatusBar,
    CustomStatusBar ? 1 : countPanelSlots(statusBarSlot),
  )
  useIsomorphicLayoutEffect(() => {
    if (CustomToolbar || !enableToolbar || !viewSettingsShown(table)) return
    return declareLazyWidget(
      table.navigation,
      'settings',
      target =>
        target.widget === 'settings' &&
        viewSettingsShown(table) &&
        !showColumnControlSkeleton(table) &&
        dataColumnsOf(table).length > 0 &&
        !!openableSettingsSection(table, target.section),
      Toolbar.reload,
    )
  }, [CustomToolbar, enableToolbar, table])

  const scrollableNodeRef = useRef<HTMLDivElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const getScrollElement = useCallback(() => scrollableNodeRef.current, [])
  const getRootElement = useCallback(() => wrapperRef.current, [])
  // Ключ перечитывания токенов: тема и появление корня (без строк — ветка заглушки).
  const sharedThemeClass = clsx(DATA_GRID_THEME_CLASS, themeClassName)
  const themeKey = [
    colorMode,
    className,
    sharedThemeClass,
    rowCount > 0,
    style?.['--qrl-comp-row-height'],
    style?.['--qrl-comp-head-row-height'],
    style?.['--qrl-comp-grid-button-size'],
  ].join('|')
  const heights = useRowHeights(table, wrapperRef, themeKey)
  useControlColumnSizes(table, wrapperRef, themeKey)

  // События над телом — вкладчикам корня делегированием (ADR 0170, §3).
  const bodyEvents = bodyEventHandlers(table, bodyEventTarget)

  // Кольцо фокуса по последнему вводу — и в Firefox после мыши (ADR 0084, CB5).
  useEffect(trackInputModality, [])
  useEffect(() => trackStickyGeometry(getScrollElement), [getScrollElement])
  useEffect(() => trackTouchedCell(getScrollElement), [getScrollElement])
  // Значки скрытых кнопок — у строк под указателем, с фокусом и тронутой (ADR 0149, §4).
  const [rowReveal] = useState(createRowReveal)
  useEffect(
    () => trackRowReveal(getScrollElement, rowReveal),
    [getScrollElement, rowReveal],
  )

  // Клавиатурная навигация: роль grid и резолвер клавиш на корне; без опции —
  // `null`, остаётся role=table без обработчиков.
  const keyboardNavigation = useKeyboardNavigationGrid(table, getScrollElement)
  const guardBeforeRef = keyboardNavigation?.guardBeforeRef
  const guardAfterRef = keyboardNavigation?.guardAfterRef

  // Смена страницы: тело к началу, активная ячейка — на первую строку (ADR 0038).
  usePageChange(table, state.pagination, rowCount, getScrollElement)

  const headerGroupsDepth = headerGroups.length
  // Высоты уровней шапки по содержимому (ADR 0218, §10); нет — высота строки шапки.
  const headLevels = useHeadLevelHeights(table)
  const levelHeights =
    headLevels?.length === headerGroupsDepth ? headLevels : undefined
  // Разделитель в 1px — между строками шапки; под последней — тень, а не рамка.
  const headHeight =
    (levelHeights
      ? levelHeights.reduce((sum, level) => sum + level, 0)
      : headerGroupsDepth * heights.head) +
    headerGroupsDepth -
    1
  // Над телом шапка, под ним — не больше строки футера.
  const aroundBody = headHeight + heights.row

  // Опечатка в словаре из JSON молча оставила бы английскую подпись (ADR 0132, LC8).
  const labelSets = (table as { options: { labelSets?: LabelSet[] } }).options
    .labelSets
  useEffect(() => {
    for (const key of localization
      ? unknownTableLabelKeys(localization, labelSets)
      : []) {
      logWarn(
        table,
        `localization: unknown label key "${key}"`,
        `localization:${key}`,
      )
    }
  }, [table, localization, labelSets])
  const tableLabel = labels.table
  // Заглушка той же высоты, пока грузится чанк: раскладка не прыгает.
  const toolbar =
    enableToolbar &&
    (CustomToolbar ? (
      <CustomPanel
        table={table}
        component={CustomToolbar}
        offset="--qrl-comp-toolbar-offset"
      />
    ) : (
      <Toolbar.Component
        fallback={
          <div
            className={dataGridStyles['toolbar-placeholder']}
            data-toolbar-placeholder=""
          />
        }
        table={table}
      />
    ))
  const statusBar =
    hasStatusBar &&
    (CustomStatusBar ? (
      <CustomPanel
        table={table}
        component={CustomStatusBar}
        offset="--qrl-comp-status-bar-offset"
      />
    ) : (
      <StatusBar table={table} slot={statusBarSlot} state={state} rows={rows} />
    ))
  const loadingLabel = labels.loading

  const {
    virtualColumns,
    bodyWidth,
    columnShifts,
    columnStarts,
    virtualizer: columnVirtualizer,
  } = useColumnVirtualizer({
    table,
    enabled: !gridStub,
    getScrollElement,
  })

  const {
    virtualRows,
    bodyHeight,
    virtualizer: rowVirtualizer,
    band: rowBand,
  } = useRowVirtualizer({
    table,
    getScrollElement,
    rowHeight: heights.row,
  })
  // Тело выше границы браузера — растянутая область (ADR 0142).
  const shownBodyHeight = clampBodyHeight(bodyHeight, aroundBody)
  useScrollStretch(getScrollElement, bodyHeight - shownBodyHeight)
  // Окно прокрутки для `table.scrollToRow` (ADR 0104).
  useScrollViewport(table, {
    getScrollElement,
    rows: rowVirtualizer,
    columns: columnVirtualizer,
  })

  const draggingCenterRow = rowDragging?.fromIndex != null
  const dragPointerY = useDragPointerY(draggingCenterRow)
  // Автопрокрутка перетаскивания строки в растянутой области — 1:1 (ADR 0142, XS6).
  useIsomorphicLayoutEffect(() => {
    const scroller = getScrollElement()
    if (scroller) scrollLayer(scroller).followDrag(draggingCenterRow)
  }, [getScrollElement, draggingCenterRow])
  const fastScrollStore = useFastScroll({
    getScrollElement,
    forceFast: () => {
      const y = dragPointerY.current
      const scroller = scrollableNodeRef.current
      return (
        y !== null &&
        !!scroller &&
        isNearAutoScrollEdge(scroller.getBoundingClientRect(), y)
      )
    },
  })
  useRowSourceWindow(table, rowSource, rowVirtualizer, fastScrollStore, rowBand)

  const virtualPaddingStyles = useColumnVirtualizerScroll({
    table,
    virtualColumns,
    columnsTotalSize: bodyWidth,
  })

  const visibleStub = gridStub ?? bodyStub
  const stubTitle =
    visibleStub && visibleStub.announce !== false
      ? visibleStub.title(labels)
      : undefined

  // Заглушки под шапкой — перед футером в таблице, без футера — после таблицы (ADR 0118, §3).
  const emptyStubs = bodyStub ? (
    <EmptyStub
      entry={bodyStub}
      context={stubContext}
      render={stubs?.[bodyStub.id]}
      className={dataGridStyles['table__body-stub']}
    />
  ) : null
  const stubsAboveFooter = !!options.enableFooter

  const showLinearProgress = refreshLoading && !showSkeleton
  // Свечение и приглушение — с задержкой и минимумом; aria-busy и объявление — сразу.
  const refreshing = useLoadingDisplay(
    showLinearProgress,
    options.refreshOptions,
  )
  // Отказ снимает приглушение сразу, без минимума показа: старые данные рабочие.
  const refreshingShown = refreshing && (refreshLoading || !loadError.present)
  // Плашка уходит (закрыта или повтор), а фокус — в тело грида, а не в никуда.
  const focusBody = () =>
    scrollableNodeRef.current
      ?.querySelector<HTMLElement>(
        '[tabindex="0"], button:not([disabled]), [href], input:not([disabled])',
      )
      ?.focus()
  const dismissLoadError = () => {
    reportAction(table, {
      plugin: 'core',
      action: 'dismissLoadError',
      source: 'pointer',
    })
    loadError.dismiss()
    if (!appFailed) dismissServerActionError(table)
    if (menuFailure) dismissTableActionFailure(table, menuFailure.key)
    focusBody()
  }
  // Escape в теле отменяет ждущее серверное действие (ADR 0153, §5); у поля правки и
  // открытого меню Escape свой.
  const cancelOnEscape = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape' || event.defaultPrevented) return
    const target = event.target as HTMLElement
    if (target.closest('input, textarea, select, [contenteditable="true"]')) {
      return
    }
    if (cancelServerPending(table, event) > 0) event.preventDefault()
  }
  const retryLoadFromBanner = loadError.retryFromBanner
    ? (event?: unknown) => {
        loadError.retryFromBanner?.(event)
        focusBody()
      }
    : undefined
  // Реальная ширина скроллбара в CSS-var — чтобы лоадер совпадал с краем контента.
  useScrollbarWidthVar(getScrollElement, wrapperRef, !gridStub)
  // Флекс-колонки делят ширину области (ADR 0216).
  useFlexColumns(table, getScrollElement)
  useSkeletonWave(wrapperRef, showSkeleton && !gridStub)
  // Волна ожидания на цели действия из контекстного меню (ADR 0155, §1) — пока хоть одно ждёт.
  const menuPending = useTableState(table, s =>
    hasWaveTargets((s as { actionStatus?: ActionStatus }).actionStatus),
  )
  usePendingWave(wrapperRef, menuPending && !gridStub)

  const containerStyles = getTableHeight({ height, maxHeight })
  // Инлайн — только РАНТАЙМ-переменные (высоты шапки/тела, drag-офсеты) и
  // переданный потребителем style. Дефолты токенов темы объявлены в theme.css и gridTheme.css.
  const wrapperStyles = {
    ...({
      '--qrl-comp-head-height': `${headHeight}px`,
      '--qrl-comp-body-height': `${shownBodyHeight}px`,
      ...Object.fromEntries(
        (levelHeights ?? []).map((level, index) => [
          `--qrl-comp-head-level-${index}-height`,
          `${level}px`,
        ]),
      ),
    } as CSSProperties),
    ...heights.vars,
    ...containerStyles,
    ...style,
  }

  const wrapperClassName = clsx(sharedThemeClass, className, {
    dark: colorMode === 'dark',
  })
  const contrastAttr = contrastAttribute(contrast)
  const colorModeAttr = colorMode === 'light' ? 'light' : undefined

  return (
    <>
      <LiveRegion
        table={table}
        labels={labels}
        loading={showLinearProgress || showSkeleton}
        failed={loadError.present}
        rowCount={rowCount}
        stubTitle={stubTitle}
        themeNode={scrollableNodeRef}
      />
      <PluginRenderVersionContext.Provider value={renderVersion}>
        <KeyboardNavigationContext.Provider value={!!keyboardNavigation}>
          <ThemeScope
            portalClassName={sharedThemeClass}
            style={style}
            colorMode={colorMode}
            contrast={contrast}
            rootRef={wrapperRef}
            host={table as never}
          >
            <IconsProvider icons={icons}>
              <GridLocaleProvider
                lang={lang}
                dateLocale={dateLocale}
                timeZone={timeZone}
                locale={locale}
                labels={labels}
              >
                <FastScrollProvider store={fastScrollStore}>
                  <RowRevealContext.Provider value={rowReveal}>
                    <div
                      ref={wrapperRef}
                      className={clsx(
                        dataGridStyles['table__theme-wrapper'],
                        wrapperClassName,
                      )}
                      data-qrl-grid=""
                      data-qrl-contrast={contrastAttr}
                      data-qrl-color-mode={colorModeAttr}
                      data-toolbar={enableToolbar || undefined}
                      data-status-bar={hasStatusBar || undefined}
                      data-refreshing={refreshingShown || undefined}
                      data-skeleton-wave={showSkeleton || undefined}
                      {...themeAttrsOf(table)}
                      style={wrapperStyles}
                    >
                      {toolbar}
                      <LinearProgress
                        label={loadingLabel}
                        active={refreshingShown}
                        errorFlash={loadError.flashKey}
                      />
                      <LoadErrorBanner
                        shown={loadError.bannerShown}
                        reason={loadError.reason}
                        title={loadError.title}
                        retry={retryLoadFromBanner}
                        onDismiss={dismissLoadError}
                      />
                      <PendingActionBanner
                        table={table}
                        themeRef={wrapperRef}
                        blocked={loadError.bannerShown}
                        onCancelled={focusBody}
                      />
                      <GridNoticeBanner
                        table={table}
                        blocked={loadError.bannerShown}
                        onDismissed={focusBody}
                      />
                      <RootHooks
                        table={table}
                        getScrollElement={getScrollElement}
                      />
                      <ScrollingAttribute getScrollElement={getScrollElement} />
                      {!gridStub && table.getIsSomeColumnsPinned() && (
                        <PinnedEdgesAttribute
                          getScrollElement={getScrollElement}
                        />
                      )}
                      {enableOverflowTooltip && (
                        <OverflowTooltip getScrollElement={getScrollElement} />
                      )}
                      {table.options.enableKeyboardShortcuts !== false && (
                        <Shortcuts
                          onOpenShortcuts={onOpenShortcuts}
                          table={table}
                          getRootElement={getRootElement}
                        />
                      )}
                      {keyboardNavigation && (
                        <div
                          ref={guardBeforeRef}
                          tabIndex={-1}
                          className={dataGridStyles['focus-guard']}
                          data-kn-guard="before"
                        />
                      )}
                      {/* Заглушка вместо таблицы — в том же дереве: тулбар и нижняя панель
                      не перемонтируются при переходе (ADR 0123). */}
                      {gridStub ? (
                        <div
                          className={clsx(
                            'data-grid__container',
                            dataGridStyles['table__stub-container'],
                          )}
                          ref={scrollableNodeRef}
                        >
                          <div className={dataGridStyles.table__stub}>
                            <EmptyStub
                              entry={gridStub}
                              context={stubContext}
                              render={stubs?.[gridStub.id]}
                              className={dataGridStyles['table__grid-stub']}
                            />
                          </div>
                        </div>
                      ) : (
                        <div
                          className={clsx(
                            'data-grid__container',
                            dataGridStyles.table__container,
                            {
                              [dataGridStyles['table__container--skeleton']]:
                                showSkeleton,
                            },
                          )}
                          data-skeleton={showSkeleton || undefined}
                          ref={scrollableNodeRef}
                          // Firefox держит прокручиваемую область в порядке Tab (KN32).
                          tabIndex={keyboardNavigation ? -1 : undefined}
                          onKeyDown={cancelOnEscape}
                          onFocus={
                            keyboardNavigation
                              ? releaseContainerFocus
                              : undefined
                          }
                          data-resizing={isResizingColumns !== false}
                          data-column-dragging={
                            columnDragActiveIdOf(state) != null || undefined
                          }
                          data-row-dragging={
                            rowDragging?.activeId != null || undefined
                          }
                          data-row-drop-invalid={
                            (rowDragging?.activeId != null &&
                              rowDragging.acceptable === false) ||
                            undefined
                          }
                          data-row-animation={
                            options.enableRowAnimation !== false || undefined
                          }
                          data-empty-stub={bodyStub?.id}
                          {...bodyEvents}
                        >
                          <DataGridTable
                            table={table}
                            headerGroups={headerGroups}
                            getRows={getRows}
                            rowSource={rowSource}
                            leafColumns={leafColumns}
                            virtualRows={virtualRows}
                            rowHeight={heights.row}
                            skeletonBodyHeight={
                              showSkeleton
                                ? initialSkeletonBodyHeight(
                                    { height, maxHeight },
                                    headHeight,
                                    options.enableFooter ? heights.row : 0,
                                    enableToolbar,
                                    hasStatusBar,
                                  )
                                : undefined
                            }
                            visibleRows={rowVirtualizer.range}
                            virtualColumns={virtualColumns}
                            columnStarts={columnStarts}
                            isResizingColumns={isResizingColumns}
                            keyboardNavigation={keyboardNavigation}
                            label={tableLabel}
                            busy={showLinearProgress}
                            skeleton={showSkeleton}
                            loadingLabel={loadingLabel}
                            endContent={
                              stubsAboveFooter ? emptyStubs : undefined
                            }
                            style={{
                              ...columnShiftVars(columnShifts),
                              ...virtualPaddingStyles,
                            }}
                          />
                          {!stubsAboveFooter && emptyStubs}
                        </div>
                      )}
                      {keyboardNavigation && (
                        <div
                          ref={guardAfterRef}
                          tabIndex={-1}
                          className={dataGridStyles['focus-guard']}
                          data-kn-guard="after"
                        />
                      )}
                      {statusBar}
                    </div>
                  </RowRevealContext.Provider>
                </FastScrollProvider>
              </GridLocaleProvider>
            </IconsProvider>
          </ThemeScope>
        </KeyboardNavigationContext.Provider>
      </PluginRenderVersionContext.Provider>
    </>
  )
}

/**
 * Основной компонент таблицы. Ожидает инстанс таблицы (useCreateTable) и высоту;
 * заглушки пустой таблицы — из реестра причин, свой вид — пропом `stubs` (ADR 0123).
 * Те же `table` и пропы — без перерисовки (ADR 0196, §3).
 */
const subscribeNothing = () => () => {}

/**
 * Первый рендер содержимого грида — переходом React (ADR 0203, §1): его рендер React режет на
 * куски. До него — пустая рамка того же размера. Серверный рендер и гидратация — сразу грид.
 */
const DataGridDeferred = <D extends LabelDictionary = LabelDictionary>(
  props: DataGridProps<D>,
) => {
  const server = useSyncExternalStore(
    subscribeNothing,
    () => false,
    () => true,
  )
  const [ready, setReady] = useState(
    () => server || !isIncremental(props.table as never),
  )
  // Вызовы прокрутки до готовности грида ждут его окна (§6).
  const { table } = props
  useIsomorphicLayoutEffect(() => {
    if (!ready) return markGridPending(table)
  }, [ready, table])
  useEffect(() => {
    if (!ready) startTransition(() => setReady(true))
  }, [ready])
  return (
    <>
      {ready ? (
        <DataGridView {...props} />
      ) : (
        <div
          className={clsx(
            dataGridStyles['table__theme-wrapper'],
            DATA_GRID_THEME_CLASS,
            props.themeClassName,
            props.className,
          )}
          data-qrl-grid=""
          data-qrl-grid-pending=""
          style={{
            ...getTableHeight({
              height: props.height ?? '100%',
              maxHeight: props.maxHeight ?? '100%',
            }),
            ...props.style,
          }}
        />
      )}
    </>
  )
}
const MemoGridContent = memo(DataGridDeferred) as typeof DataGridView

function GridWithComponents<D extends LabelDictionary>({
  components,
  portalContainer,
  ...props
}: DataGridProps<D>) {
  return (
    <UiComponentsProvider components={components}>
      <PortalContainerProvider value={portalContainer}>
        <CommandPlacementContext.Provider value={commandPlacement}>
          <MemoGridContent {...props} />
        </CommandPlacementContext.Provider>
      </PortalContainerProvider>
    </UiComponentsProvider>
  )
}
export const DataGrid = memo(GridWithComponents, (previous, next) => {
  const { components: a, ...previousProps } = previous
  const { components: b, ...nextProps } = next
  return shallowEqual(a, b) && shallowEqual(previousProps, nextProps)
}) as typeof DataGridView
