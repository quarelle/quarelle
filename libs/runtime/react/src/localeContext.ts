import { createContext } from 'react'

export interface LocaleSettings {
  lang?: string
  locale?: string
  dateLocale?: string
  timeZone?: string
}

export const LocaleContext = createContext<LocaleSettings>({})
