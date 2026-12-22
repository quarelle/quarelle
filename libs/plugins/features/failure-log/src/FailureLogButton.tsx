import { CircleAlert } from 'lucide-react'
import { type ComponentType } from 'react'
import { commonOptionsOf } from '../../../../grid/engine/src/assembly/commonFeature'
import { usePluginView } from '../../../../grid/engine/src/extensions/pluginViews'
import {
  ProductFailureLog,
  type ProductFailureLogPanelProps,
} from './ProductFailureLog'
/**
 * Кнопка журнала отказов в тулбаре (ADR 0177, JR1): видна всегда, красный бабл — число записей
 * журнала (группа — одна запись, ADR 0227, AO6), без них бабла нет. Поповер — ленивый модуль
 * (ADR 0061); `table.showFailureLog()` открывает его через кнопку.
 */
import { useEffect } from 'react'

import type { ToolbarComponentProps } from '../../../../grid/engine/src/assembly/createSlots'
import type { Failures } from '../../../../grid/engine/src/actions/failures/failuresFeature'
import { useLazyPopover } from '../../../../grid/engine/src/actions/lazyOpening'
import { useLocalization } from '../../../../grid/engine/src/localization'
import { preloadable } from '../../../../runtime/react/src/preloadable'
import { useLatest } from '../../../../runtime/react/src/useLatest'
import { useSliceProjection } from '../../../../grid/engine/src/state/reactivity'
import { useIconOverrides } from '../../../../grid/rendering/src/icons'
import { ToolbarButton } from '../../../../grid/rendering/src/controls/ToolbarButton'
import { registerFailureLogOpener } from './failureLogFeature'
import { journalCount } from './journal'
import { failureLogLabels } from './labels'

const FailureLogPopover = preloadable(() =>
  import('./FailureLogPopover').then(module => module.FailureLogPopover),
)

const BuiltinFailureLogButton = ({ table }: ToolbarComponentProps) => {
  const labels = useLocalization()
  const { failureLog: FailureLogIcon = CircleAlert } = useIconOverrides()
  const count = useSliceProjection(
    table,
    'failures',
    (failures: Failures | undefined) => journalCount(failures),
  )
  const popover = useLazyPopover(
    table,
    FailureLogPopover,
    all => failureLogLabels(all).failureLog,
    true,
    { plugin: 'failureLog' },
  )
  const open = useLatest(() => popover.onOpenChange(true))
  useEffect(
    () => registerFailureLogOpener(table, () => open.current()),
    [table, open],
  )
  const label =
    count > 0
      ? failureLogLabels(labels).failureLogButton(count)
      : failureLogLabels(labels).failureLog
  const icon = <FailureLogIcon width={16} height={16} />
  const placeholder = (
    <ToolbarButton
      label={label}
      icon={icon}
      active={count > 0}
      count={count}
      indicatorTone="error"
      aria-haspopup="dialog"
      data-testid="failure-log-button"
      {...popover.trigger}
    />
  )
  if (!popover.ready) return placeholder

  return (
    <FailureLogPopover.Component
      fallback={placeholder}
      table={table}
      label={label}
      icon={icon}
      count={count}
      open={popover.open}
      onOpenChange={popover.onOpenChange}
    />
  )
}

export function FailureLogButton(props: ToolbarComponentProps) {
  const view = usePluginView<ComponentType<ProductFailureLogPanelProps>>(
    commonOptionsOf(props.table).pluginViews,
    'failureLog/Panel',
  )
  return view ? (
    <ProductFailureLog table={props.table} view={view} />
  ) : (
    <BuiltinFailureLogButton {...props} />
  )
}
