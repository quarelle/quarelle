import type { ReactNode } from 'react'
import {
  LocalizationContext,
  type GridLabels,
} from '../../engine/src/localization'
import { UiLocaleProvider } from '../../../ui/locale/src/UiLocaleProvider'

export function GridLocaleProvider({
  labels,
  lang,
  dateLocale,
  timeZone,
  locale,
  children,
}: {
  labels: GridLabels
  lang: string
  dateLocale?: string
  timeZone?: string
  locale: string
  children: ReactNode
}) {
  return (
    <UiLocaleProvider
      lang={lang}
      locale={locale}
      dateLocale={dateLocale}
      timeZone={timeZone}
    >
      <LocalizationContext.Provider value={labels}>
        {children}
      </LocalizationContext.Provider>
    </UiLocaleProvider>
  )
}
