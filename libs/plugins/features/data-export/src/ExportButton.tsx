/**
 * Кнопка «Экспорт» в тулбаре (ADR 0044, EX1, EX6, EX28). Одна доступная комбинация —
 * клик выгружает сразу; иначе открывает панель настроек (лениво). Пока серверный
 * `onExport` или асинхронный формат (XL7) в ожидании, кнопка `aria-busy` с бликом,
 * серверная выгрузка заблокирована; отказ объявляется и пишется в реестр
 * отказов (ADR 0177, §2). До прихода данных
 * клиентская выгрузка — скелет кнопки, серверная доступна (ADR 0122).
 */
import { Download } from 'lucide-react'
import { announceLabel } from '../../../../grid/engine/src/accessibility/announcer'
import {
  cancelPending,
  cancelSourceOf,
} from '../../../../grid/engine/src/actions/cancellation'
import {
  reportAction,
  sourceOf,
} from '../../../../grid/engine/src/diagnostics/debugActions'
import { type ComponentType, useRef, useState } from 'react'

import type { ToolbarComponentProps } from '../../../../grid/engine/src/assembly/createSlots'
import { useLazyPopover } from '../../../../grid/engine/src/actions/lazyOpening'
import {
  failureKeyOf,
  reportFailure,
  resolveFailure,
} from '../../../../grid/engine/src/actions/failures/failuresFeature'
import { useLocalization } from '../../../../grid/engine/src/localization'
import { preloadable } from '../../../../runtime/react/src/preloadable'
import {
  useKeyedSlice,
  useTableState,
} from '../../../../grid/engine/src/state/reactivity'
import { rejectionText } from '../../../../runtime/async/src/thenable'
import { isSkeletonShown } from '../../../../grid/engine/src/rows/skeletonOptions'
import { hasVisibleDataColumns } from '../../../../grid/engine/src/stubs'
import { useIconOverrides } from '../../../../grid/rendering/src/icons'
import {
  ToolbarButton,
  ToolbarSkeleton,
} from '../../../../grid/rendering/src/controls/ToolbarButton'
import { runExport } from '../../data-export-model/src/runExport'
import {
  axesBeforeData,
  resolveAxes,
  resolveSettings,
  singleSettings,
  whereOf,
} from '../../data-export-model/src/settings'
import type { ExportSettings } from '../../data-export-model/src/types'
import { dataExportLabels } from './labels'

import { commonOptionsOf } from '../../../../grid/engine/src/assembly/commonFeature'
import { usePluginView } from '../../../../grid/engine/src/extensions/pluginViews'
import { useExportPanelModel, type ProductExportPanelProps } from './panelModel'
import type { ExportPanelProps } from './ExportPanel'

function ProductPanel({
  view: View,
  table,
  axes,
  busy,
  pending,
  failed,
  onCancel,
  disabled,
  direct,
  onRun,
}: Pick<ExportPanelProps, 'table' | 'axes' | 'busy' | 'pending' | 'onRun'> & {
  failed: boolean
  view: ComponentType<ProductExportPanelProps>
  disabled: boolean
  direct: boolean
  onCancel?: () => void
}) {
  const model = useExportPanelModel(table, axes)
  if (!model) return null
  const canRun = !disabled && !pending && !(busy && model.isServer)
  return (
    <View
      {...model}
      direct={direct}
      disabled={disabled}
      canRun={canRun}
      busy={busy}
      failed={failed}
      cancel={onCancel}
      run={() => {
        if (canRun) onRun(model.settings, model.isServer)
      }}
    />
  )
}

const ExportPanel = preloadable(() =>
  import('./ExportPanel').then(module => module.ExportPanel),
)

const EXPORT_PROCESS = { process: 'export' }

export const ExportButton = ({ table }: ToolbarComponentProps) => {
  const labels = useLocalization()
  const { download: DownloadIcon = Download } = useIconOverrides()
  // Серверная выгрузка не блокирует кнопку (можно выгрузить страницу), клиентская — блокирует.
  const [busy, setBusy] = useState<false | 'server' | 'client'>(false)
  // Отказ выгрузки (XL7): состояние для пользовательской панели, запись — в реестре отказов (ADR 0177, §2).
  const [failed, setFailed] = useState(false)
  // Ref, а не state: два клика подряд до перерисовки не должны запустить вторую выгрузку.
  const running = useRef<false | 'server' | 'client'>(false)

  // Выбор строк меняет доступность значений оси «Строки».
  useKeyedSlice(table, 'rowSelection')
  useTableState(table, state => state.columnVisibility)
  const resolved = resolveAxes(table)
  const beforeData = isSkeletonShown(table)
  const axes =
    resolved && beforeData ? axesBeforeData(table, resolved) : resolved
  const view = usePluginView<ComponentType<ProductExportPanelProps>>(
    commonOptionsOf(table).pluginViews,
    'dataExport/Panel',
  )
  const single = axes && singleSettings(axes)
  // Панель нужна, только когда комбинаций больше одной: иначе модуль не грузится.
  const popover = useLazyPopover(
    table,
    ExportPanel,
    all => dataExportLabels(all).export,
    !!axes && !single && !view,
    { plugin: 'dataExport' },
  )

  const start = (settings: ExportSettings, isServer: boolean) => {
    // Идущая клиентская выгрузка блокирует любую; серверная — только серверную.
    if (running.current === 'client' || (isServer && running.current)) return
    const report = { plugin: 'dataExport', action: 'export' }
    const id = reportAction(table, {
      ...report,
      detail: { ...settings, server: isServer },
      source: sourceOf(globalThis.event),
    })
    const pending = runExport(table, settings, { ...report, cause: id })
    setFailed(false)
    resolveFailure(table, failureKeyOf(EXPORT_PROCESS))
    if (pending) {
      running.current = isServer ? 'server' : 'client'
      setBusy(isServer ? 'server' : 'client')
      pending
        .catch((error: unknown) => {
          const reason = rejectionText(error) ?? labels.actionFailedFallback
          setFailed(true)
          reportFailure(table, {
            action: { plugin: 'dataExport', action: 'export' },
            target: EXPORT_PROCESS,
            reason,
            retry: () => start(settings, isServer),
          })
          // Отметки на кнопке нет — отказ слышен объявлением (ADR 0177, OB2).
          announceLabel(table, all =>
            all.announceActionFailed(dataExportLabels(all).export, reason),
          )
        })
        .finally(() => {
          running.current = false
          setBusy(false)
        })
    }
  }

  if (!axes) return null
  // До данных выгружать нечего, кроме серверной выгрузки (ADR 0122, TF5).
  if (beforeData && !resolveSettings(axes)) {
    return <ToolbarSkeleton data-testid="export-skeleton" />
  }

  if (view)
    return (
      <ProductPanel
        view={view}
        table={table}
        axes={axes}
        busy={!!busy}
        pending={busy === 'client'}
        failed={failed}
        onCancel={
          busy
            ? () => {
                cancelPending(
                  table,
                  { kind: 'export' },
                  cancelSourceOf(globalThis.event),
                )
              }
            : undefined
        }
        disabled={!hasVisibleDataColumns(table)}
        direct={!!single}
        onRun={start}
      />
    )

  const icon = <DownloadIcon width={16} height={16} />
  // Без видимых колонок выгружать нечего (ADR 0123, ES10).
  if (!hasVisibleDataColumns(table)) {
    return (
      <ToolbarButton
        label={dataExportLabels(labels).export}
        icon={icon}
        disabled
        data-testid="export-button"
      />
    )
  }
  if (single) {
    const isServer = whereOf(table, single) === 'server'
    return (
      <ToolbarButton
        label={dataExportLabels(labels).export}
        icon={icon}
        pending={busy === 'client'}
        aria-busy={!!busy || undefined}
        data-testid="export-button"
        onClick={() => start(single, isServer)}
      />
    )
  }

  const placeholder = (
    <ToolbarButton
      label={dataExportLabels(labels).export}
      icon={icon}
      aria-haspopup="dialog"
      data-testid="export-button"
      {...popover.trigger}
    />
  )
  if (!popover.ready) return placeholder

  return (
    <ExportPanel.Component
      fallback={placeholder}
      table={table}
      axes={axes}
      busy={!!busy}
      pending={busy === 'client'}
      open={popover.open}
      onOpenChange={popover.onOpenChange}
      onRun={start}
    />
  )
}
