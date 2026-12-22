/**
 * Последний ввод — клавиатура или указатель. Фокус открывает подсказку только после
 * клавиатуры: меню возвращает фокус на свою кнопку и после выбора мышью, а браузерный
 * `:focus-visible` при переводе фокуса скриптом наследует признак предыдущего элемента.
 * Слушатели ставятся один раз, при первой подсказке, — импорт модуля их не ставит.
 */
let keyboardInput = false
let tracking = false
export const trackInput = () => {
  if (tracking) return
  tracking = true
  document.addEventListener(
    'keydown',
    event => {
      if (!event.metaKey && !event.ctrlKey && !event.altKey)
        keyboardInput = true
    },
    true,
  )
  document.addEventListener(
    'pointerdown',
    () => {
      keyboardInput = false
    },
    true,
  )
}

export const isKeyboardInput = () => keyboardInput

// ADR 0354. Порталы и независимые корни React могут делить один документ.
const visibleHint = new WeakMap<Document, () => void>()
const pendingHint = new WeakMap<Document, () => void>()

export function claimHint(owner: Document, hide?: () => void) {
  cancelPending(owner)
  visibleHint.get(owner)?.()
  if (!hide) return
  visibleHint.set(owner, hide)
  return () => {
    if (visibleHint.get(owner) === hide) visibleHint.delete(owner)
  }
}
export const hasVisibleHint = (owner: Document) => visibleHint.has(owner)

export function cancelPending(owner: Document) {
  pendingHint.get(owner)?.()
}

/** Only an outstanding intent listens for Escape. Let the parent handle the key too. */
export function scheduleHint(
  owner: Document,
  delay: number,
  open: () => void,
  cancelled: () => void,
) {
  function clear() {
    clearTimeout(timer)
    owner.removeEventListener('keydown', escape, true)
    if (pendingHint.get(owner) === cancel) pendingHint.delete(owner)
  }
  function cancel() {
    clear()
    cancelled()
  }
  function escape(event: KeyboardEvent) {
    if (event.key === 'Escape') cancel()
  }
  const timer = setTimeout(() => {
    clear()
    open()
  }, delay)
  owner.addEventListener('keydown', escape, true)
  pendingHint.set(owner, cancel)
  return clear
}
