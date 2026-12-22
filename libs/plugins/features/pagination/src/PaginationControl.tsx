import { useOptionalUiComponent } from '../../../../grid/rendering/src/controls/components'
import { SelectAdapter } from '../../../options/src/SelectAdapter'
import {
  reportAction,
  userSourceOf,
} from '../../../../grid/engine/src/diagnostics/debugActions'
/**
 * Контрол пагинации в нижней панели (ADR 0038): выбор размера, диапазон
 * «from–to of total», кнопки «первая/назад/вперёд/последняя». Размечен как
 * `navigation`; бизнес-колбэк — на действие пользователя.
 */
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react'
import { useId } from 'react'

import { useLazyPopover } from '../../../../grid/engine/src/actions/lazyOpening'
import { preloadable } from '../../../../runtime/react/src/preloadable'
import type { StatusBarComponentProps } from '../../../../grid/engine/src/assembly/createSlots'
import { useLocalization } from '../../../../grid/engine/src/localization'
import { isSkeletonShown } from '../../../../grid/engine/src/rows/skeletonOptions'
import { Skeleton } from '../../../../ui/skeleton/src'
import { useIconOverrides } from '../../../../grid/rendering/src/icons'
import { pageRange, resolvePageSizes } from './model'
import { usePaginationController } from './usePaginationController'
import { PageButton } from './PageButton'
import { PageNumberButtons, PageNumberInput } from './PageNumbers'
import { SelectTrigger } from '../../../../ui/select-trigger/src/SelectTrigger'
import styles from './Pagination.module.css'
import { paginationLabels } from './labels'

const PageSizeSelect = preloadable(() =>
  import('./PageSizeSelect').then(module => module.PageSizeSelect),
)

const ICON_SIZE = 16
const empty = (rowCount: number) => rowCount === 0

export const PaginationControl = ({ table }: StatusBarComponentProps) => {
  const labels = useLocalization()
  const {
    firstPage: FirstPage = ChevronsLeft,
    previousPage: PreviousPage = ChevronLeft,
    nextPage: NextPage = ChevronRight,
    lastPage: LastPage = ChevronsRight,
  } = useIconOverrides()
  const { state, commands, availability } = usePaginationController(table)
  const { pageIndex, pageSize, known, rowCount, pageCount } = state
  // Заглушку сменяет выбор по состоянию: клик по ней до загрузки не теряется (PG20),
  // ожидание и ошибка загрузки видны на ней (ADR 0061, LZ15–LZ16).
  const Control = useOptionalUiComponent('Select')
  const sizeSelect = useLazyPopover(
    table,
    PageSizeSelect,
    all => paginationLabels(all).rowsPerPage,
    !Control && table.options.paginationPageSizes !== false,
    { plugin: 'pagination', detail: () => ({ menu: 'pageSize' }) },
  )
  const sizeLabelId = useId()
  const sizeTriggerId = useId()

  if (!availability.enabled) return null
  const { from, to } = pageRange(state, rowCount)
  const pageSizesOption = table.options.paginationPageSizes
  // Номера — только при известном итоге: прыжок мог бы уйти за конец данных (ADR 0192, §6).
  const pageNumbers =
    known && !empty(rowCount)
      ? (table.options.paginationPageNumbers ?? false)
      : false

  const sizePlaceholder = (
    <>
      <span id={sizeLabelId} className={styles.label}>
        {paginationLabels(labels).rowsPerPage}
      </span>
      {/* Имя — подпись и видимое значение, как у настоящего списка (WCAG 2.5.3). */}
      <SelectTrigger
        id={sizeTriggerId}
        aria-labelledby={`${sizeLabelId} ${sizeTriggerId}`}
        aria-haspopup="listbox"
        {...sizeSelect.trigger}
      >
        {pageSize}
      </SelectTrigger>
    </>
  )

  return (
    <nav
      aria-label={paginationLabels(labels).pagination}
      className={styles.pagination}
      data-testid="pagination"
    >
      {pageSizesOption !== false && (
        <div className={styles.pageSize}>
          {Control ? (
            <>
              <span className={styles.label}>
                {paginationLabels(labels).rowsPerPage}
              </span>
              <SelectAdapter
                control={Control}
                label={paginationLabels(labels).rowsPerPage}
                choice={{
                  value: pageSize,
                  options: resolvePageSizes(
                    pageSizesOption ?? [],
                    pageSize,
                  ).map(value => ({ value, label: String(value) })),
                  onValueChange: commands.changeSize,
                }}
                onOpenChange={next =>
                  reportAction(table, {
                    plugin: 'pagination',
                    action: next ? 'openMenu' : 'closeMenu',
                    detail: () => ({ menu: 'pageSize' }),
                    source: userSourceOf(),
                  })
                }
              />
            </>
          ) : sizeSelect.ready ? (
            <PageSizeSelect.Component
              fallback={sizePlaceholder}
              label={paginationLabels(labels).rowsPerPage}
              pageSize={pageSize}
              pageSizes={resolvePageSizes(pageSizesOption ?? [], pageSize)}
              onChange={commands.changeSize}
              open={sizeSelect.open}
              onOpenChange={sizeSelect.onOpenChange}
            />
          ) : (
            sizePlaceholder
          )}
        </div>
      )}
      <span className={styles.range} data-testid="pagination-range">
        {isSkeletonShown(table) ? (
          <Skeleton
            width="100%"
            height="var(--qrl-comp-skeleton-text-height)"
          />
        ) : known ? (
          paginationLabels(labels).pageRange(from, to, rowCount)
        ) : (
          paginationLabels(labels).pageRangeOfMany(from, to)
        )}
      </span>
      <div
        className={styles.buttons}
        data-page-numbers={pageNumbers || undefined}
      >
        <PageButton
          action="first"
          className={styles.edge}
          label={paginationLabels(labels).firstPage}
          icon={<FirstPage width={ICON_SIZE} height={ICON_SIZE} />}
          disabled={!availability.first}
          onClick={commands.first}
        />
        <PageButton
          action="previous"
          label={paginationLabels(labels).previousPage}
          icon={<PreviousPage width={ICON_SIZE} height={ICON_SIZE} />}
          disabled={!availability.previous}
          onClick={commands.previous}
        />
        {pageNumbers === 'buttons' && (
          <PageNumberButtons
            pageIndex={pageIndex}
            pageCount={pageCount}
            onChange={commands.goTo}
          />
        )}
        {pageNumbers === 'input' && (
          <PageNumberInput
            pageIndex={pageIndex}
            pageCount={pageCount}
            onChange={commands.goTo}
          />
        )}
        <PageButton
          action="next"
          label={paginationLabels(labels).nextPage}
          icon={<NextPage width={ICON_SIZE} height={ICON_SIZE} />}
          disabled={!availability.next}
          onClick={commands.next}
        />
        <PageButton
          action="last"
          className={styles.edge}
          label={paginationLabels(labels).lastPage}
          icon={<LastPage width={ICON_SIZE} height={ICON_SIZE} />}
          disabled={!availability.last}
          onClick={commands.last}
        />
      </div>
    </nav>
  )
}
