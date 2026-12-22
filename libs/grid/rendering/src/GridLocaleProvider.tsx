import type { ReactNode } from 'react'
import {
  LocalizationContext,
  type GridLabels,
} from '../../engine/src/localization'
import { UiLocaleProvider } from '../../../ui/locale/src/UiLocaleProvider'

export function GridLocaleProvider({
  labels,
  locale,
  children,
}: {
  labels: GridLabels
  locale: string
  children: ReactNode
}) {
  return (
    <UiLocaleProvider lang={locale} locale={locale}>
      <LocalizationContext.Provider value={labels}>
        {children}
      </LocalizationContext.Provider>
    </UiLocaleProvider>
  )
}
