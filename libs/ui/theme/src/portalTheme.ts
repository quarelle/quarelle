import { createContext, useContext, type CSSProperties } from 'react'
import { clsx } from 'clsx'

/** Both the positioner and the surface resolve tokens outside the trigger's DOM tree. */
export const portalThemeClass = (dark: boolean, ownerClass?: string): string =>
  clsx('qrl-theme', ownerClass, dark && 'dark')

/** Атрибуты темы корня портала: контраст (ADR 0088) и светлая тема под тёмным предком (ADR 0090). */
export interface PortalThemeData {
  style?: CSSProperties
  'data-qrl-contrast'?: 'more' | 'standard'
  'data-qrl-color-mode'?: 'light'
}

const PortalThemeContext = createContext(portalThemeClass(false))
const PortalThemeDataContext = createContext<PortalThemeData>({})

export const PortalThemeProvider = PortalThemeContext.Provider
export const PortalThemeDataProvider = PortalThemeDataContext.Provider

/** Класс темы для элемента в портале; по умолчанию тему определяет контейнер. */
export const usePortalThemeClass = (): string => useContext(PortalThemeContext)

/** Атрибуты темы для корня портала. */
export const usePortalThemeData = (): PortalThemeData =>
  useContext(PortalThemeDataContext)
