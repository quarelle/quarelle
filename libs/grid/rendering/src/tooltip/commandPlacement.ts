import type { CommandPlacement } from './rowHint'
import { watchGroupPlacement } from './groupPlacement'

export const commandPlacement: CommandPlacement = {
  watchGroupPlacement,
  side(node) {
    // Read layout only for an opening hint. The column may have moved or been pinned.
    const grid = node.closest('.data-grid__container')?.getBoundingClientRect()
    const width = node.ownerDocument.documentElement.clientWidth
    const middle =
      (Math.max(0, grid?.left ?? 0) + Math.min(width, grid?.right ?? width)) / 2
    const box = node.getBoundingClientRect()
    return box.left + box.width / 2 < middle ? 'right' : 'left'
  },
  // A sticky header can cover a row before it leaves the scrollport.
  observeAnchor(target, close) {
    const grid = target.closest('.data-grid__container')
    const head = grid?.querySelector('.data-grid__head')
    if (!grid || !head || head.contains(target)) return
    const sync = () => {
      const box = target.getBoundingClientRect()
      const header = head.getBoundingClientRect()
      if (box.bottom <= header.bottom && box.bottom > header.top) close()
    }
    grid.addEventListener('scroll', sync)
    sync()
    return () => grid.removeEventListener('scroll', sync)
  },
}
