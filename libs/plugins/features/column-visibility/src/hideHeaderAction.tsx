/**
 * «Скрыть колонку» / «Скрыть группу» в кебабе заголовка (ADR 0035, CV14). Только
 * строка меню (`placement: 'menu'`): иконки-глаза в каждом заголовке нет, без
 * плагина-меню заголовка пункт не показывается, расположение настроек на него не влияет (ADR 0443).
 */
import type { HeaderComponentProps } from '../../../../grid/engine/src/assembly/createSlots'
import type { HeaderAction } from '../../../../grid/engine/src/actions/headerActions'
import { isCoveredHeader } from '../../../../grid/engine/src/columns/headerSpans'
import { useIcons } from '../../../../grid/rendering/src/icons'
import {
  countVisibleColumns,
  getHide,
  labelOf,
  type VisibilityColumn,
} from './columnTree'
import { announceKeptTransforms, willRemainHint } from './hiddenTransforms'
import { requestStubFocus } from './columnsHiddenStub'
import {
  setColumnsVisible,
  type VisibilityControlTable,
} from './applyVisibility'
import { columnVisibilityLabels } from './labels'

const HideIcon = () => {
  const { hideColumn: Icon } = useIcons()
  return <Icon width={16} height={16} />
}

const leavesOf = ({ column }: HeaderComponentProps) =>
  column.getLeafColumns() as unknown as VisibilityColumn[]

const hideIds = (ctx: HeaderComponentProps) =>
  ctx.header && isCoveredHeader(ctx.header) ? null : getHide(leavesOf(ctx))

const isGroup = ({ column }: HeaderComponentProps) => column.columns.length > 0

export const hideHeaderAction: HeaderAction = {
  id: 'columnVisibility.hide',
  slot: 'rightHeaderSlot',
  placement: 'menu',
  visible: ctx => hideIds(ctx) !== null,
  icon: () => <HideIcon />,
  label: labels => columnVisibilityLabels(labels).hideColumn,
  // Что останется после скрытия: сортировка, фильтр, группировка (ADR 0204, HT5).
  hint: (ctx, labels) => {
    const ids = hideIds(ctx)
    return ids ? willRemainHint(ctx.table, ids, labels) : undefined
  },
  action: ctx => (isGroup(ctx) ? 'hideGroup' : 'hide'),
  onSelect: ctx => {
    const ids = hideIds(ctx)
    if (!ids) return
    const table = ctx.table as unknown as VisibilityControlTable
    if (countVisibleColumns(table) === ids.length) requestStubFocus(table)
    setColumnsVisible(table, ids, false)
    announceKeptTransforms(
      ctx.table,
      leavesOf(ctx)
        .filter(leaf => ids.includes(leaf.id))
        .map(leaf => ({ id: leaf.id, label: labelOf(leaf) })),
    )
  },
}
