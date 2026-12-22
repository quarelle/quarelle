import type { GroupPlacement } from './rowHint'

export const hintControls =
  'button, input, select, textarea, a[href], [role="button"], [tabindex="0"]'

/** Leave space for half the arrow (6px) and Base UI's 5px corner padding. */
export function headerPlacement(
  cell: Element,
  anchor: DOMRect,
  width: number,
  height: number,
  gap: number,
): GroupPlacement {
  const root = cell.closest('[data-qrl-grid]')!
  const viewport = cell.ownerDocument.documentElement
  const center = anchor.left + anchor.width / 2
  const origin = center - width / 2
  const inset = Math.min(11, width / 2)
  const min = Math.max(5, center + inset - width)
  const max = Math.min(viewport.clientWidth - width - 5, center - inset)
  const blocks: DOMRect[] = []
  const collect = (region: Element) => {
    for (const control of region.querySelectorAll(hintControls)) {
      if (cell.contains(control)) continue
      const box = control.getBoundingClientRect()
      if (
        box.width &&
        box.height &&
        box.right > min - 4 &&
        box.left < max + width + 4
      )
        blocks.push(box)
    }
  }
  const toolbar = root.querySelector('[role="toolbar"]')
  if (toolbar) collect(toolbar)
  const head = cell.closest('.data-grid__head')
  if (head) collect(head)
  const offsetAt = (top: number) => {
    if (top < 5 || top + height > viewport.clientHeight - 5 || min > max) return
    const obstacles = blocks.filter(
      box => box.bottom > top && box.top < top + height,
    )
    const candidates = [
      Math.max(min, Math.min(origin, max)),
      ...obstacles.flatMap(box => [box.left - width - 4, box.right + 4]),
    ]
    const left = candidates
      .sort((a, b) => Math.abs(a - origin) - Math.abs(b - origin))
      .find(
        x =>
          x >= min &&
          x <= max &&
          obstacles.every(
            box => x + width <= box.left - 4 || x >= box.right + 4,
          ),
      )
    return left === undefined ? undefined : left - origin
  }
  const above = offsetAt(anchor.top - gap - height)
  if (above !== undefined)
    return { side: 'top', interactive: true, alignOffset: above }
  const bottom = anchor.bottom + gap
  // Only inspect the leading rendered rows within the panel's reach.
  const body = cell
    .closest('.data-grid__container')
    ?.querySelector('.data-grid__body')
  if (body)
    for (const row of body.children) {
      if (!row.matches('.data-grid__body-row')) continue
      const box = row.getBoundingClientRect()
      if (box.top >= bottom + height) break
      if (box.bottom > bottom) collect(row)
    }
  const below = offsetAt(bottom)
  return below === undefined
    ? { side: 'top', interactive: false }
    : { side: 'bottom', interactive: true, alignOffset: below }
}
