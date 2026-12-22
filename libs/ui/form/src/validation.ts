import { flushSync } from 'react-dom'

const edits = new WeakMap<Element, () => void>()

export function registerEdit(
  input: HTMLInputElement | HTMLTextAreaElement,
  finish: () => void,
) {
  edits.set(input, finish)
  return () => {
    if (edits.get(input) === finish) edits.delete(input)
  }
}

// Hidden validation inputs delegate focus to their interactive control.
const targets = new WeakMap<HTMLInputElement, HTMLElement>()

export function focusInvalid(
  input: HTMLInputElement,
  target: HTMLElement | null | undefined,
) {
  if (!target) return
  if (
    input.form &&
    Element.prototype.hasAttribute.call(input.form, 'data-qrl-form')
  )
    targets.set(input, target)
  else target.focus()
}

export function validateForm(form: HTMLFormElement) {
  // requestSubmit does not blur the active segment. The submit handler must
  // see the completed controlled value in this same event.
  // Named inputs can shadow both form.elements and form.checkValidity.
  const prototype = HTMLFormElement.prototype
  const controls: HTMLFormControlsCollection = Reflect.get(
    prototype,
    'elements',
    form,
  )
  const pending = Array.from(controls, element => edits.get(element))
  if (pending.some(Boolean))
    flushSync(() => pending.forEach(finish => finish?.()))
  if (prototype.checkValidity.call(form)) return true
  for (const control of Array.from(controls)) {
    if (
      !(control instanceof HTMLElement) ||
      !('willValidate' in control) ||
      !control.willValidate ||
      !control.matches(':invalid')
    )
      continue
    const target =
      control instanceof HTMLInputElement
        ? (targets.get(control) ?? control)
        : control
    target.focus()
    // A hidden or inert control may be invalid but unable to accept focus.
    if (target.matches(':focus, :focus-within')) break
  }
  return false
}
