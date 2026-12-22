import {
  createContext,
  useContext,
  useRef,
  type ReactNode,
  type RefObject,
} from 'react'
import {
  UiLocaleProvider,
  useUiLocale,
} from '../../../locale/src/UiLocaleProvider'

const Anchor = createContext<RefObject<HTMLButtonElement | null> | null>(null)
export function useLanguageAnchor() {
  return useContext(Anchor)
}

/** Capture the language at the trigger before the panel leaves its DOM subtree. */
export function PortalLanguage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null)
  const { lang } = useUiLocale(ref)
  return (
    <Anchor.Provider value={ref}>
      <UiLocaleProvider lang={lang}>{children}</UiLocaleProvider>
    </Anchor.Provider>
  )
}
