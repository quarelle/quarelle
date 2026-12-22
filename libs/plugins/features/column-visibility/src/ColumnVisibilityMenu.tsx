/* eslint-disable react-hooks/static-components -- ADR 0243: резолвер возвращает тип компонента из карты, объявленной приложением. */
/**
 * Содержимое меню колонок (ADR 0035, CV3–CV11; ADR 0133): поиск, корень «Все колонки»,
 * дерево колонок с трёхсостоянными галочками групп и линиями дерева, подвал «Выбрано N
 * колонок» и «Сбросить». Дерево разворачивается в плоский список и виртуализируется:
 * при тысячах колонок рисуются только видимые строки (I4–I5).
 */
import { Eraser } from 'lucide-react'
import {
  reportAction,
  sourceOf,
} from '../../../../grid/engine/src/diagnostics/debugActions'
import {
  type ReactNode,
  type RefObject,
  useMemo,
  useRef,
  useState,
} from 'react'

import { useVirtualizer } from '../../../../runtime/virtualization/src/tanstack-virtual/react-virtual'

import {
  describeColumnTransforms,
  type ShownColumnTransform,
} from '../../../../grid/engine/src/columns/columnTransforms'
import {
  type GridLabels,
  useLocalization,
} from '../../../../grid/engine/src/localization'
import { ItemButton } from '../../../../ui/popup/src/items/ItemButton'
import { useIconOverrides } from '../../../../grid/rendering/src/icons'
import { TreeLines } from '../../../tree-lines/src/controls/TreeLinesLayer'
import { useTableState } from '../../../../grid/engine/src/state/reactivity'
import type { Table } from '../../../../grid/types/src'
import { optionsLabels } from '../../../options/src/labels'
import { Button as BuiltinButton } from '../../../../ui/button/src'
import { SearchField } from '../../../../ui/field/src/search/SearchField'
import { PopupEmptyState } from '../../../../ui/popup/src/results/PopupEmptyState'
import { PopupSearchResults } from '../../../../ui/popup/src/results/PopupSearchResults'
import { SearchMatch } from '../../../../ui/field/src/search/SearchMatch'
import { PopupItem } from '../../../../ui/popup/src/items/PopupItem'
import { PopupPanel } from '../../../../ui/popup/src/panel/PopupPanel'
import { useScrollFade } from '../../../../ui/popup/src/scroll/useScrollFade'
import { useUiComponent } from '../../../../grid/rendering/src/controls/components'
import { Checkbox as DefaultCheckbox } from '../../../../ui/checkbox/src/Checkbox'
import { Tooltip } from '../../../../ui/tooltip/src'
import {
  useColumnVisibilityController,
  type ColumnVisibilityItem,
} from './useColumnVisibilityController'
import type { VisibilityControlTable } from './applyVisibility'

import clsx from 'clsx'
import scrollStyles from '../../../../ui/popup/src/scroll/scrollFade.module.css'
import styles from './ColumnVisibilityMenu.module.css'
import { capitalized, clearHiddenTransforms } from './hiddenTransforms'
import { columnVisibilityLabels } from './labels'

const ROW_HEIGHT = 32
const OVERSCAN = 8
const MAX_VISIBLE_ROWS = 10

interface ColumnVisibilityMenuProps {
  table: Table<any, any>
  /** Поле поиска получает фокус при открытии меню. */
  searchRef?: RefObject<HTMLInputElement | null>
}

/** Строка дерева: узел и его линии — `1` на уровне, где ветка предка идёт дальше. */
interface TreeRow {
  node: ColumnVisibilityItem
  branch: string
}

/** Плоский список под корнем «Все колонки»: уровень узла — его глубина + 1. */
const flatten = (
  nodes: readonly ColumnVisibilityItem[],
  prefix = '',
): TreeRow[] =>
  nodes.flatMap((node, index) => {
    const branch = prefix + (index < nodes.length - 1 ? '1' : '0')
    return [{ node, branch }, ...flatten(node.children, branch)]
  })

/** Строка-флажок дерева: колонка, группа или корень «Все колонки» (глубина −1). */
const CheckRow = ({
  node,
  label,
  name = label,
  query,
  end,
  onToggle,
}: {
  node: ColumnVisibilityItem
  label: string
  /** Доступное имя флажка; у скрытой колонки — с её преобразованиями (HT3). */
  name?: string
  query?: string
  /** Справа: значки преобразований скрытой колонки и «Снять». */
  end?: ReactNode
  onToggle?: (columnIds: string[], visible: boolean) => void
}) => {
  const Checkbox = useUiComponent('Checkbox', DefaultCheckbox)
  const state = node.state
  const disabled = node.disabled

  return (
    <PopupItem
      render={<label />}
      className={styles.row}
      style={{
        paddingInlineStart: `calc(var(--qrl-comp-popup-item-padding-x) + ${node.depth + 1} * var(--qrl-tree-indent))`,
      }}
      data-disabled={disabled || undefined}
      end={end}
    >
      <Checkbox
        className="row-select-checkbox"
        checked={state === 'checked'}
        indeterminate={state === 'indeterminate'}
        disabled={disabled}
        label={name}
        // Меню — в композите тулбара: без tabIndex галочки выпали бы из порядка Tab.
        tabIndex={disabled ? undefined : 0}
        onCheckedChange={(_, event) => {
          const toggle = node.toggle(sourceOf(event))
          if (!toggle) return
          onToggle?.(toggle.columnIds, toggle.visible)
        }}
      />
      <Tooltip title={label} overflowOnly>
        <span className={styles.label} data-option-label="">
          <SearchMatch text={label} query={query} />
        </span>
      </Tooltip>
    </PopupItem>
  )
}

/**
 * Справа у скрытой колонки с преобразованиями (ADR 0204, §3): одна кнопка-ластик в активном
 * цвете — тултип называет, что с колонкой сейчас, нажатие всё снимает; у только что скрытой —
 * перед ней подсказка «остаются».
 */
const HiddenTransforms = ({
  columnId,
  transforms,
  kept,
  table,
  labels,
  onCleared,
}: {
  columnId: string
  transforms: ShownColumnTransform[]
  kept: boolean
  table: VisibilityControlTable
  labels: GridLabels
  onCleared: () => void
}) => {
  const { clearColumnTransforms: EraserIcon = Eraser } = useIconOverrides()
  const names = transforms.map(t => t.name)
  return (
    <span className={styles.trailing}>
      {kept && (
        <span className={styles.kept} data-transforms-kept="">
          {capitalized(
            columnVisibilityLabels(labels).transformsKept(names, names.length),
          )}
        </span>
      )}
      <ItemButton
        active
        indicator={false}
        label={
          transforms.length === 1 && transforms[0]!.kind === 'filter'
            ? columnVisibilityLabels(labels).activeFilters
            : columnVisibilityLabels(labels).activeTransforms(
                capitalized(transforms.map(t => t.description).join(', ')),
              )
        }
        data-testid="column-visibility-clear-transforms"
        data-transforms={transforms.map(t => t.kind).join(' ')}
        onClick={event => {
          // Кнопка уходит: фокус — на флажок той же колонки, а не туда, куда его бросит движок.
          event.currentTarget
            .closest('li')
            ?.querySelector<HTMLElement>('.row-select-checkbox')
            ?.focus()
          clearHiddenTransforms(table, columnId, sourceOf(event))
          onCleared()
        }}
      >
        <EraserIcon />
      </ItemButton>
    </span>
  )
}

const ColumnRow = ({
  row: { node, branch },
  query,
  table,
  top,
  labels,
  kept,
  onToggle,
  onCleared,
}: {
  row: TreeRow
  query: string
  table: VisibilityControlTable
  top: number
  labels: GridLabels
  /** Колонку скрыли в этом меню: перед кнопкой — подсказка «остаются» (HT6). */
  kept: boolean
  onToggle: (columnIds: string[], visible: boolean) => void
  onCleared: (columnId: string) => void
}) => {
  // Преобразования — только у скрытого листа: у видимой колонки они видны в шапке.
  const hidden = node.children.length === 0 && node.state === 'unchecked'
  const transforms = hidden
    ? describeColumnTransforms(table, node.id, labels)
    : []
  const name =
    transforms.length > 0
      ? [
          node.label,
          columnVisibilityLabels(labels).hiddenColumn,
          ...transforms.map(t => t.description),
        ].join(', ')
      : node.label
  return (
    <li
      className={styles.item}
      style={{ transform: `translateY(${top}px)` }}
      data-column-id={node.id}
      data-column-group={node.children.length > 0 || undefined}
    >
      <CheckRow
        node={node}
        label={node.label}
        name={name}
        query={query}
        onToggle={onToggle}
        end={
          transforms.length > 0 ? (
            <HiddenTransforms
              columnId={node.id}
              transforms={transforms}
              kept={kept}
              table={table}
              labels={labels}
              onCleared={() => onCleared(node.id)}
            />
          ) : undefined
        }
      />
      {/* После строки: подложка наведения не закрывает линии. */}
      <TreeLines branch={branch} open={node.children.length > 0} />
    </li>
  )
}

export const ColumnVisibilityMenu = ({
  table,
  searchRef,
}: ColumnVisibilityMenuProps) => {
  const Button = useUiComponent('Button', BuiltinButton)
  const labels = useLocalization()
  const [query, setQuery] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const scrollerRef = useScrollFade(scrollRef)

  // Перерисовка на смену видимости, порядка, закрепления и преобразований (ADR 0204).
  useTableState(table, state => ({
    sorting: (state as { sorting?: unknown }).sorting,
    columnFilters: (state as { columnFilters?: unknown }).columnFilters,
    grouping: (state as { grouping?: unknown }).grouping,
  }))
  // Колонки, скрытые в этом меню, — у них подсказка «остаются» вместо значков (HT6).
  const [kept, setKept] = useState<ReadonlySet<string>>(() => new Set())
  const onToggle = (columnIds: string[], visible: boolean) => {
    setKept(current => {
      const next = new Set(current)
      for (const id of columnIds) {
        if (visible) next.delete(id)
        else next.add(id)
      }
      return next
    })
  }
  const onCleared = (columnId: string) =>
    setKept(current => {
      if (!current.has(columnId)) return current
      const next = new Set(current)
      next.delete(columnId)
      return next
    })

  const control = table as unknown as VisibilityControlTable
  const { root, visibleCount, reset } = useColumnVisibilityController(
    table,
    query,
  )
  const rows = useMemo(() => flatten(root.children), [root])

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: OVERSCAN,
    // Первая страница строк — сразу, до измерения поповера.
    initialRect: { width: 0, height: MAX_VISIBLE_ROWS * ROW_HEIGHT },
  })

  return (
    <PopupPanel
      className={styles.menu}
      footerClassName={styles.footer}
      footer={
        <>
          <span className={styles.count} data-testid="column-visibility-count">
            {columnVisibilityLabels(labels).selectedColumns(visibleCount)}
          </span>
          {/* eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра. */}
          <Button variant="ghost" onClick={event => reset(sourceOf(event))}>
            {columnVisibilityLabels(labels).resetColumns}
          </Button>
        </>
      }
    >
      <SearchField
        gridField
        showIcon
        clear={{
          label: optionsLabels(labels).clearSearch,
          onClick: () => {
            setQuery('')
          },
          'data-testid': 'column-visibility-clear-search',
        }}
        inputRef={searchRef}
        type="search"
        value={query}
        placeholder={columnVisibilityLabels(labels).searchColumns}
        aria-label={columnVisibilityLabels(labels).searchColumns}
        onChange={event => {
          reportAction(table, {
            plugin: 'columnVisibility',
            action: 'searchColumns',
            detail: { query: event.target.value },
            source: 'keyboard',
          })
          setQuery(event.target.value)
        }}
      />
      <PopupSearchResults className={styles.columns} filtering={Boolean(query)}>
        {rows.length > 0 ? (
          <>
            <div className={styles.root} data-testid="column-visibility-all">
              <CheckRow
                node={root}
                label={columnVisibilityLabels(labels).allColumns}
                onToggle={onToggle}
              />
              <TreeLines branch="" open />
            </div>
            <div
              ref={scrollerRef}
              className={clsx(scrollStyles.scrollFade, styles.scroller)}
              data-popup-scroller=""
            >
              <ul
                className={styles.tree}
                style={{ height: virtualizer.getTotalSize() }}
                aria-label={columnVisibilityLabels(labels).columns}
              >
                {virtualizer.getVirtualItems().map(item => (
                  <ColumnRow
                    key={`${rows[item.index].node.id}-${item.index}`}
                    row={rows[item.index]}
                    query={query}
                    table={control}
                    top={item.start}
                    labels={labels}
                    kept={kept.has(rows[item.index].node.id)}
                    onToggle={onToggle}
                    onCleared={onCleared}
                  />
                ))}
              </ul>
            </div>
          </>
        ) : (
          <PopupEmptyState
            title={columnVisibilityLabels(labels).noColumnsFound}
          />
        )}
      </PopupSearchResults>
    </PopupPanel>
  )
}
