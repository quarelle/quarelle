/** Scope delegation to the actual scroll container, including nested grids. */
export function bodyEventTarget(
  element: EventTarget | null,
  container: HTMLElement,
) {
  const node = element as Element | null
  if (!node || node.closest?.('.data-grid__container') !== container) return
  const rowElement =
    node.closest<HTMLElement>('.data-grid__body-row[data-row-id]') ?? undefined
  const cellElement =
    node.closest<HTMLElement>('.data-grid__body-cell[data-column-id]') ??
    undefined
  if (!rowElement && !cellElement) return
  if (rowElement && !container.contains(rowElement)) return
  if (cellElement && !container.contains(cellElement)) return
  return {
    rowElement,
    cellElement,
    rowId: rowElement?.dataset.rowId,
    columnId: cellElement?.dataset.columnId,
  }
}
