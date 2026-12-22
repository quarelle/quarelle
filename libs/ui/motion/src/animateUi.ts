const preferences = new WeakMap<Window, MediaQueryList>()

/** Finite UI Kit effects only. CSS and animations owned by the app stay independent. */
export function animateUi(
  node: HTMLElement,
  frames: Keyframe[] | PropertyIndexedKeyframes,
  timing: KeyframeAnimationOptions,
) {
  const view = node.ownerDocument.defaultView
  if (!view || !node.animate) return null
  let preference = preferences.get(view)
  if (!preference) {
    preference = view.matchMedia('(prefers-reduced-motion: reduce)')
    preferences.set(view, preference)
  }
  if (preference.matches) return null

  const animation = node.animate(frames, timing)
  const finish = (event: MediaQueryListEvent) => {
    // Keep the final frame and the owner's normal finish handler (e.g. tag copies).
    if (event.matches && animation.playState !== 'idle') animation.finish()
  }
  preference.addEventListener('change', finish)
  const release = () => preference.removeEventListener('change', finish)
  void animation.finished.then(release, release)
  return animation
}
