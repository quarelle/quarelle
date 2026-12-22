import { headerPlacement, hintControls } from './headerPlacement'
import type { GroupPlacement } from './rowHint'

/** Measure only the open panel and rows within its reach. Hidden commands still own their hit areas. */
export function watchGroupPlacement(
  target: Element,
  panel: HTMLElement,
  gap: number,
  place: (p: GroupPlacement) => void,
) {
  const row = target.closest('.data-grid__body-row')
  const cell = target.closest('.data-grid__head-cell')
  const bodyCell = target.closest('.data-grid__body-cell')
  const inBody = !!bodyCell && !target.closest('.row__button')
  const grid = target.closest('.data-grid__container')
  const viewport = target.ownerDocument.documentElement
  const win = target.ownerDocument.defaultView
  if ((!row && !cell) || !grid || !win) return
  cell?.setAttribute('data-command-hint', '')
  const sync = () => {
    const height = panel.offsetHeight
    const width = panel.offsetWidth
    if (!height || !width) return
    const anchor = target.getBoundingClientRect()
    if (cell) {
      place(headerPlacement(cell, anchor, width, height, gap))
      return
    }
    if (!row) return
    const left = Math.max(
      5,
      Math.min(
        anchor.left + (anchor.width - width) / 2,
        viewport.clientWidth - width - 5,
      ),
    )
    const blocked = (region: Element, top: number, bottom: number) => {
      for (const control of region.querySelectorAll(hintControls)) {
        if (control === target || control.contains(target)) continue
        const rect = control.getBoundingClientRect()
        if (!rect.width || rect.bottom <= top || rect.top >= bottom) continue
        // Collapsed command slots expand towards the value on hover.
        const start = control.closest('.cell__button')
          ? rect.left - rect.width
          : rect.left
        if (start < left + width && rect.right > left) return true
      }
      return false
    }
    const free = (above: boolean) => {
      const top = above ? anchor.top - gap - height : anchor.bottom + gap
      const bottom = top + height
      if (top < 5 || bottom > viewport.clientHeight - 5) return false
      if (inBody) {
        // The issue marker is in the corner, so its panel can reach the same row.
        if (blocked(row, top, bottom)) return false
        const edge = grid.querySelector(
          above ? '.data-grid__head' : '.data-grid__footer',
        )
        if (edge) {
          const rect = edge.getBoundingClientRect()
          if (
            rect.top < bottom &&
            rect.bottom > top &&
            blocked(edge, top, bottom)
          )
            return false
        }
      }
      const sibling = above ? 'previousElementSibling' : 'nextElementSibling'
      for (let other = row[sibling]; other; other = other[sibling]) {
        if (!other.matches('.data-grid__body-row')) continue
        const box = other.getBoundingClientRect()
        if (above ? box.bottom <= top : box.top >= bottom) break
        if (inBody) {
          if (blocked(other, top, bottom)) return false
          continue
        }
        for (const button of other.querySelectorAll('.row__button button')) {
          const rect = button.getBoundingClientRect()
          if (!rect.width || rect.right <= left || rect.left >= left + width)
            continue
          // A lazy icon can shift the button baseline when its row becomes active.
          const centered = box.top + (box.height - rect.height) / 2
          if (
            Math.min(rect.top, centered) < bottom &&
            Math.max(rect.bottom, centered + rect.height) > top
          )
            return false
        }
      }
      return true
    }
    const above = free(true)
    const below = !above && free(false)
    place({ side: below ? 'bottom' : 'top', interactive: above || below })
  }
  const observer = new ResizeObserver(sync)
  for (const node of [
    grid,
    row,
    bodyCell,
    cell,
    target,
    panel,
    cell?.closest('[data-qrl-grid]')?.querySelector('[role="toolbar"]'),
  ])
    if (node) observer.observe(node)
  grid.addEventListener('scroll', sync)
  win.addEventListener('resize', sync)
  sync()
  return () => {
    cell?.removeAttribute('data-command-hint')
    observer.disconnect()
    grid.removeEventListener('scroll', sync)
    win.removeEventListener('resize', sync)
  }
}
