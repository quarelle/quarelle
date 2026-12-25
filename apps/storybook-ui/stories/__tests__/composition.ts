// Native keydown alone misses composition listeners on portalled surfaces.
export function composeKeys(target: HTMLElement, ...keys: string[]) {
  target.dispatchEvent(
    new CompositionEvent('compositionstart', { bubbles: true }),
  )
  try {
    for (const key of keys) {
      target.dispatchEvent(
        new KeyboardEvent('keydown', {
          key,
          bubbles: true,
          cancelable: true,
          isComposing: true,
        }),
      )
    }
  } finally {
    target.dispatchEvent(
      new CompositionEvent('compositionend', { bubbles: true }),
    )
  }
}
