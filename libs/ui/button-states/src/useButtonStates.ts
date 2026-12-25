import {
  type ForwardedRef,
  type ButtonHTMLAttributes,
  type SyntheticEvent,
  type RefObject,
  createElement,
  useEffect,
  useRef,
  useState,
} from 'react'

import { useForwardedNode } from '../../../runtime/react/src/assignRef'
import { longestTransition } from '../../../runtime/dom/src/cssTime'
import { phaseLayerOf } from './useErrorFlash'

import styles from '../../ring-states/src/ringStates.module.css'
/** @inline */
export interface ButtonStatesProps {
  /**
   * Shows progress and blocks repeated activation while preserving focus.
   *
   * @defaultValue `false`
   */
  pending?: boolean
}
/** Keep the spinner mounted through fade-out without delaying activation. */
export function usePendingSpinner(
  ref: RefObject<HTMLElement | null>,
  active: boolean,
) {
  const [shown, setShown] = useState(active)
  if (active && !shown) setShown(true)
  const leaving = !active && shown
  useEffect(() => {
    const el = ref.current
    if (!leaving || !el) {
      return
    }
    // Не пересчитываем стили всей таблицы в задаче, которая сняла ожидание.
    let finish: ReturnType<typeof setTimeout> | undefined
    const measure = setTimeout(() => {
      finish = setTimeout(
        () => setShown(false),
        longestTransition(phaseLayerOf(el)),
      )
    }, 0)
    return () => {
      clearTimeout(measure)
      clearTimeout(finish)
    }
  }, [ref, leaving])

  if (!shown) return null
  return createElement('span', {
    className: styles.spinner + ' ' + styles.pendingSpinner,
    'data-pending-spinner': '',
    'data-phase': active ? 'pending' : 'leaving',
    'aria-hidden': true,
  })
}
/**
 * Ожидание кнопки (ADR 0250). `busy` — ожидание, которое отметили
 * снаружи `aria-busy` (серверное действие, ADR 0116): индикатор виден, нажатия не глушатся.
 */
export const useButtonStates = (
  forwardedRef: ForwardedRef<HTMLButtonElement>,
  pending: boolean | undefined,
  props: ButtonHTMLAttributes<HTMLButtonElement>,
) => {
  const own = useRef<HTMLButtonElement | null>(null)
  const ref = useForwardedNode(own, forwardedRef)
  const busy = props['aria-busy']
  const active = !!pending || busy === true || busy === 'true'
  const indicator = usePendingSpinner(own, active)
  const blocked:
    | Pick<
        ButtonHTMLAttributes<HTMLButtonElement>,
        | 'aria-busy'
        | 'aria-disabled'
        | 'onClick'
        | 'onPointerDown'
        | 'onMouseDown'
        | 'onKeyDown'
      >
    | undefined = pending
    ? {
        'aria-busy': true,
        'aria-disabled': true,
        onClick: preventClick,
        onPointerDown: undefined,
        onMouseDown: undefined,
        onKeyDown: event => {
          if (event.key === 'Escape') props.onKeyDown?.(event)
        },
      }
    : undefined

  return {
    buttonProps: {
      ref,
      ...blocked,
      'data-pending': pending || undefined,
      'data-pending-leaving': (!active && !!indicator) || undefined,
    },
    className: styles.ring,
    indicator,
    active,
  }
}

function preventClick(event: SyntheticEvent) {
  event.preventDefault()
}
