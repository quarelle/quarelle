/**
 * Текст шире или выше своего блока. Ширина — по `Range`: Firefox округляет
 * `scrollWidth` вверх. Высота у `line-clamp` — по двум сигналам: Chromium и Firefox
 * дают скрытые строки в `scrollHeight`, WebKit — только в `Range`; допуск в полстроки
 * гасит разницу между высотой глифов и `line-height`.
 */
export const isOverflowing = (element: HTMLElement | null) => {
  if (!element) return false
  // В кнопке с иконкой подпись может быть уже самого триггера.
  for (const child of element.children) {
    if (
      child.clientWidth > 0 &&
      child.scrollWidth > child.clientWidth + 1 &&
      getComputedStyle(child).textOverflow === 'ellipsis'
    )
      return true
  }
  const range = element.ownerDocument.createRange()
  range.selectNodeContents(element)
  const text = range.getBoundingClientRect()
  const box = element.getBoundingClientRect()
  const style = getComputedStyle(element)
  const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2
  return (
    text.width > box.width + 1 ||
    element.scrollHeight > element.clientHeight + 1 ||
    text.height > box.height + line / 2
  )
}

/** Observe only the current interaction. Text can change without resizing the box. */
export function watchOverflow(
  target: HTMLElement,
  change: (clipped: boolean) => void,
) {
  let previous = isOverflowing(target)
  const sync = () => {
    const next = isOverflowing(target)
    if (next === previous) return
    previous = next
    change(next)
  }
  const resize = new ResizeObserver(sync)
  resize.observe(target)
  const mutation = new MutationObserver(sync)
  mutation.observe(target, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['class', 'style'],
  })
  const fonts = target.ownerDocument.fonts
  fonts.addEventListener('loadingdone', sync)
  return () => {
    resize.disconnect()
    mutation.disconnect()
    fonts.removeEventListener('loadingdone', sync)
  }
}
