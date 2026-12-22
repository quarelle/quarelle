// Содержимое ячейки скелета (ADR 0060, SL18–SL20): одно правило для первой загрузки,
// хвоста ленты, быстрой прокрутки и слота броска.
import type { CSSProperties } from 'react'
import type { CommonColumnDef } from '../../../engine/src/assembly/commonFeature.types'
import {
  type SkeletonCellKind,
  getSkeletonBarWidth,
  getSkeletonCellKind,
} from '../../../engine/src/rows/skeletonOptions'
import { Skeleton } from '../../../../ui/skeleton/src'
import { useUiRoleSkeleton } from '../controls/components'
import type { Column } from '../../../types/src'

const CONTROL_SIZE = 'var(--qrl-comp-skeleton-control-size)'
const CELL_HEIGHT = 'var(--qrl-comp-skeleton-cell-height)'

/**
 * Квадрат контрола служебной колонки. Выбор строки рисует роль Checkbox, раскрытие —
 * IconButton; адаптер роли задаёт размер и скругление статическим `skeleton` (ADR 0243).
 */
function ControlSkeleton({
  role,
  animation,
}: {
  role: 'Checkbox' | 'IconButton'
  animation: 'wave' | false
}) {
  const geometry = useUiRoleSkeleton(role)
  const radius = geometry?.radius
  const style:
    (CSSProperties & { '--qrl-comp-skeleton-radius'?: string }) | undefined =
    radius === undefined
      ? undefined
      : {
          '--qrl-comp-skeleton-radius':
            typeof radius === 'number' ? `${radius}px` : radius,
        }
  return (
    <Skeleton
      width={geometry?.width ?? CONTROL_SIZE}
      height={geometry?.height ?? geometry?.width ?? CONTROL_SIZE}
      animation={animation}
      style={style}
    />
  )
}

/** Вид ячейки скелета колонки: `columnDef.skeletonCell` или умолчание. */
export const skeletonCellKindOf = (
  column: Column<any, any, unknown>,
  isServiceColumn: boolean,
) =>
  getSkeletonCellKind(
    (column.columnDef as CommonColumnDef).skeletonCell,
    isServiceColumn,
  )

/** Полоска длиной по колонке, квадрат контрола или пусто; `wave` — бегущий блик. */
export const renderSkeletonCell = (
  columnId: string,
  kind: SkeletonCellKind,
  wave: boolean,
) => {
  const animation = wave && 'wave'
  if (kind === 'control' || kind === 'toggle') {
    return (
      <ControlSkeleton
        role={kind === 'control' ? 'Checkbox' : 'IconButton'}
        animation={animation}
      />
    )
  }
  if (kind === 'bar') {
    return (
      <Skeleton
        width={`${getSkeletonBarWidth(columnId)}%`}
        height={CELL_HEIGHT}
        animation={animation}
      />
    )
  }
  return null
}
