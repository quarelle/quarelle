import { pendingIndicatorOf } from '../helpers'
import { contrast } from '../../../../../examples/storybook/shared/__tests__/visual/a11y-helpers'
import type { Shot } from './tree-lines-helpers'
/** Цвет, которым залита область: самый частый в её пикселях. */
const fillOf = (shot: Shot, surface: HTMLElement) => {
  const box = surface.getBoundingClientRect()
  const counts = new Map<string, number>()
  for (let x = box.left + 4; x < box.right - 4; x += 3)
    for (let y = box.top + 4; y < box.bottom - 4; y += 3) {
      const key = String(shot.rgb(x, y))
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
  const [top] = [...counts].sort((a, b) => b[1] - a[1])
  return [...top![0].split(',').map(Number), 1]
}

/** Самая контрастная к заливке точка спиннера. */
export const spinnerContrast = (
  shot: Shot,
  surface: HTMLElement,
  button: HTMLElement,
) => {
  const fill = fillOf(shot, surface)
  const box = pendingIndicatorOf(button)!.getBoundingClientRect()
  let best = 0
  for (let x = box.left; x < box.right; x++)
    for (let y = box.top; y < box.bottom; y++)
      best = Math.max(best, contrast([...shot.rgb(x, y), 1], fill))
  return { best, fill: fill.slice(0, 3).join(',') }
}
