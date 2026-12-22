import { parseDuration } from '../../../../runtime/dom/src/cssTime'

/**
 * Длительность (мс) и кривая движения строк (ADR 0107) — из токенов темы у узла грида:
 * вычисленный переход учитывает переопределения темы и уменьшенное движение (MO3).
 */
export const rowMotionTiming = (node: HTMLElement) => {
  const probe = document.createElement('span')
  probe.style.transition =
    'opacity var(--qrl-comp-row-motion-duration) var(--qrl-comp-motion-easing)'
  node.append(probe)
  const { transitionDuration, transitionTimingFunction } =
    getComputedStyle(probe)
  probe.remove()
  return {
    duration: parseDuration(transitionDuration),
    easing: transitionTimingFunction,
  }
}
