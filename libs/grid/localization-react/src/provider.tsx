import { ReactNode, useMemo } from 'react'

import { LocalizationContext } from './localization'
import {
  DEFAULT_LOCALE,
  type LabelDictionary,
  resolveLabels,
} from '../../labels/src'

export interface LocalizationProviderProps {
  localization?: LabelDictionary
  lang?: string
  locale?: string
  children: ReactNode
}

export const LocalizationProvider = ({
  localization,
  lang,
  locale = lang ?? DEFAULT_LOCALE,
  children,
}: LocalizationProviderProps) => {
  const value = useMemo(
    () => resolveLabels(localization, locale, lang ?? 'en'),
    [localization, locale, lang],
  )

  return (
    <LocalizationContext.Provider value={value}>
      {children}
    </LocalizationContext.Provider>
  )
}
