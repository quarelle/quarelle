/** Detect actual movement, including horizontal scroll. Layout alone can dispatch scroll. */
export function trackPhysicalScroll(element: Element) {
  let left = element.scrollLeft
  let top = element.scrollTop
  return () => {
    const nextLeft = element.scrollLeft
    const nextTop = element.scrollTop
    if (left === nextLeft && top === nextTop) return false
    left = nextLeft
    top = nextTop
    return true
  }
}
