/**
 * Дескриптор действия сортировки. Инлайн — циклящая иконка-кнопка с
 * номером приоритета мультисорта в бабле; в кебаб-меню — пункты asc/desc/сброс. Длина
 * сортировки читается через `table.atoms.sorting.get()`; реактивность обеспечивает
 * грид подпиской на `table.atoms.sorting`.
 */
import { ChevronDown, ChevronUp, ChevronsUpDown } from 'lucide-react'
import type { MouseEvent } from 'react'

import type { GridLabels } from '../../../../grid/engine/src/localization'
import { useIconOverrides } from '../../../../grid/rendering/src/icons'
import type {
  HeaderAction,
  HeaderMenuItem,
} from '../../../../grid/engine/src/actions/headerActions'
import type { HeaderComponentProps } from '../../../../grid/engine/src/assembly/createSlots'
import { readPluginHooks } from '../../../../grid/engine/src/extensions/definePlugin'
import { runServerAction } from '../../../../grid/engine/src/actions/serverActions'
import type { ColumnSortingHooks } from './types'

import '../../../../grid/rendering/src/controls/cellControls/buttonVisibility.css'
import { columnSortingLabels } from './labels'

type SortDir = 'asc' | 'desc' | 'none'

/** Тематизируемая иконка направления сортировки (читает `useIconOverrides`). */
const SortActionIcon = ({ direction }: { direction: SortDir }) => {
  const {
    sort = ChevronsUpDown,
    sortAsc = ChevronUp,
    sortDesc = ChevronDown,
  } = useIconOverrides()
  const key =
    direction === 'asc' ? 'sortAsc' : direction === 'desc' ? 'sortDesc' : 'sort'
  const Icon = { sort, sortAsc, sortDesc }[key]

  // Ключ иконки из `icons`: какая показана, видно и при своём наборе иконок.
  return <Icon data-icon={key} width={16} height={16} />
}

/** Число сортируемых столбцов (в v9 читаем из атома, не из getState). */
const getSortingCount = (table: HeaderComponentProps['table']): number =>
  (
    table as unknown as { atoms: { sorting: { get: () => unknown[] } } }
  ).atoms.sorting.get().length

/** Позиция столбца в мультисортировке (1-based) или `null`. */
const getMultiSortPosition = ({
  column,
  table,
}: HeaderComponentProps): { position: number; total: number } | null => {
  const total = getSortingCount(table)
  const index = column.getSortIndex()

  return total > 1 && index >= 0 ? { position: index + 1, total } : null
}

/** Тултип (без приоритета): по СЛЕДУЮЩЕЙ операции. */
/** Что сделает нажатие: разные состояния — разные действия справочника (ADR 0182, §4). */
const getSortAction = ({
  column,
}: HeaderComponentProps): 'sortAscending' | 'sortDescending' | 'clearSort' => {
  const operation = column.getIsSorted()
  const next = column.getNextSortingOrder()
  if (!operation && next === 'desc') return 'sortDescending'
  if (!next) return 'clearSort'
  return next === 'asc' ? 'sortAscending' : 'sortDescending'
}

const getTitle = (ctx: HeaderComponentProps, labels: GridLabels): string =>
  columnSortingLabels(labels)[getSortAction(ctx)]

export const sortHeaderAction: HeaderAction = {
  id: 'columnSorting',
  slot: 'rightHeaderSlot',
  order: 1,
  visible: ({ column }) => column.getCanSort(),
  icon: ctx => (
    <SortActionIcon direction={ctx.column.getIsSorted() || 'none'} />
  ),
  label: labels => columnSortingLabels(labels).actionSort,
  action: getSortAction,
  ariaLabel: (ctx, labels) => {
    const title = getTitle(ctx, labels)
    const multi = getMultiSortPosition(ctx)

    return multi
      ? `${title}, ${columnSortingLabels(labels).sortPriority(multi.position, multi.total)}`
      : title
  },
  active: ({ column }) => !!column.getIsSorted(),
  className: () => 'column-sort__button',
  count: ctx => getMultiSortPosition(ctx)?.position,
  onSelect: ({ column, table }, event?: MouseEvent<HTMLButtonElement>) => {
    const { onToggleColumnSort } = readPluginHooks<ColumnSortingHooks>(
      table,
      'columnSorting',
    )
    const next = column.getNextSortingOrder()

    runServerAction(
      table,
      'sorting',
      () => column.getToggleSortingHandler()?.(event),
      context => onToggleColumnSort(column.id, next, context),
      { control: 'columnSorting', columns: [column.id] },
    )
  },
  menuItems: ({ column, table }, labels): HeaderMenuItem[] => {
    const { onToggleColumnSort } = readPluginHooks<ColumnSortingHooks>(
      table,
      'columnSorting',
    )
    const current = column.getIsSorted()
    const menuCause = {
      control: 'columnSorting',
      columns: [column.id],
      menu: true,
    }

    const setDirection = (desc: boolean, dir: 'asc' | 'desc') =>
      runServerAction(
        table,
        'sorting',
        // Явный выбор в меню задаёт направление, заменяя сортировку (без накопления).
        () => column.toggleSorting(desc, false),
        context => onToggleColumnSort(column.id, dir, context),
        menuCause,
      )

    const items: HeaderMenuItem[] = [
      {
        id: 'asc',
        label: columnSortingLabels(labels).sortAscending,
        icon: <SortActionIcon direction="asc" />,
        active: current === 'asc',
        onSelect: () => setDirection(false, 'asc'),
      },
      {
        id: 'desc',
        label: columnSortingLabels(labels).sortDescending,
        icon: <SortActionIcon direction="desc" />,
        active: current === 'desc',
        onSelect: () => setDirection(true, 'desc'),
      },
    ]

    // Уровень мультисортировки без клавиши-модификатора — касанию и мыши (ADR 0231, §7).
    const others = (
      table as unknown as {
        atoms: { sorting: { get: () => { id: string }[] } }
      }
    ).atoms.sorting
      .get()
      .filter(sort => sort.id !== column.id)
    if (!current && others.length > 0 && column.getCanMultiSort()) {
      items.push({
        id: 'add',
        label: columnSortingLabels(labels).addToSorting,
        icon: <SortActionIcon direction="asc" />,
        onSelect: () =>
          runServerAction(
            table,
            'sorting',
            () => column.toggleSorting(false, true),
            context => onToggleColumnSort(column.id, 'asc', context),
            menuCause,
          ),
      })
    }

    if (table.options.enableSortingRemoval) {
      items.push({
        id: 'clear',
        label: columnSortingLabels(labels).clearSort,
        icon: <SortActionIcon direction="none" />,
        disabled: !current,
        onSelect: () =>
          runServerAction(
            table,
            'sorting',
            () => column.clearSorting(),
            context => onToggleColumnSort(column.id, false, context),
            menuCause,
          ),
      })
    }

    return items
  },
}
