import type { ComponentProps } from 'react'
import { preloadable } from '../../../runtime/react/src/preloadable'

type CalendarProps = ComponentProps<typeof import('./CalendarView').default>
type TimeProps = ComponentProps<typeof import('./TimeView').default>

// Narrow entry points keep dynamic imports away from the runtime package barrels.
export const CalendarView: ReturnType<typeof preloadable<CalendarProps>> =
  preloadable(() => import('./CalendarView').then(module => module.default))
export const TimeView: ReturnType<typeof preloadable<TimeProps>> = preloadable(
  () => import('./TimeView').then(module => module.default),
)
