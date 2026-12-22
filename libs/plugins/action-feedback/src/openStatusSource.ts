import type {
  WidgetNavigation,
  WidgetTarget,
} from '../../../grid/engine/src/navigation/widgetNavigation'

// The summary closes before the destination is ready. Respect focus moved elsewhere.
export function openStatusSource(
  navigation: WidgetNavigation,
  target: WidgetTarget,
  origin: HTMLElement,
) {
  const doc = origin.ownerDocument
  const initiating = doc.activeElement
  void navigation.open(target, { origin }).then(result => {
    if (
      (result === 'failed' || result === 'unavailable') &&
      (doc.activeElement === initiating || doc.activeElement === doc.body)
    )
      origin.focus({ preventScroll: true })
  })
}
