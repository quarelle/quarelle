import { createContext, useContext } from 'react'

import type { GridLabels } from '../../labels/src'
import { ENGLISH_LABELS } from '../../labels/src'

/** Подписи смонтированной таблицы: умолчания или разрешённый словарь приложения. */
export const LocalizationContext = createContext<GridLabels>(ENGLISH_LABELS)

/**
 * Read the current grid's labels, including plugin labels and application overrides.
 */
export const useLocalization = (): GridLabels => useContext(LocalizationContext)
