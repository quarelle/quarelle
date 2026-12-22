import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
  type RefObject,
} from 'react'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'

/** Override built-in UI commands and validation. Functions return a complete phrase. */
export interface UiMessages {
  chooseDate?: string
  chooseDateTime?: string
  chooseEndTime?: string
  chooseRange?: string
  chooseStartTime?: string
  chooseTime?: string
  clearDate?: string
  clearDateTime?: string
  clearField?: string
  clearRange?: string
  clearSearch?: string
  clearSelection?: string
  country?: string
  countrySearch?: string
  dateUnavailable?: string
  day?: string
  dayPeriod?: string
  decimalPlaces?: (args: { limit: number; separator: string }) => string
  decimalSeparator?: (args: { separator: string }) => string
  decrease?: string
  digitsAfterSeparator?: string
  digitsAfterSign?: string
  hours?: string
  increase?: string
  integerRequired?: string
  invalidCurrency?: string
  invalidDate?: string
  invalidEmail?: string
  invalidNumber?: string
  invalidNumberSettings?: string
  invalidPhone?: string
  invalidUnit?: string
  invalidUrl?: string
  loadCommandsError?: string
  loadMoreOptionsError?: string
  loadOptionsError?: string
  loadingMoreOptions?: string
  loadingOptions?: string
  maxLength?: (args: { limit: number }) => string
  maximumNumber?: (args: { value: string }) => string
  minLength?: (args: { limit: number }) => string
  minimumNumber?: (args: { value: string }) => string
  minimumSelected?: (args: { count: number }) => string
  minutes?: string
  month?: string
  monthNavigation?: string
  nextMonth?: string
  noMatches?: string
  noOptions?: string
  noResults?: string
  numberExample?: (args: { separator: string }) => string
  numberOutOfRange?: string
  numberPrecision?: string
  numberRequired?: string
  pasteCurrency?: (args: { currency: string }) => string
  pasteNumber?: string
  pastePercent?: string
  pastePhone?: string
  pasteUnit?: string
  phoneCountryRequired?: string
  phoneRequired?: string
  previousMonth?: string
  rangeEnd?: string
  rangeOrder?: string
  rangeStart?: string
  rangeUnavailable?: string
  remove?: (args: { label: string }) => string
  required?: string
  retry?: string
  search?: string
  searchByName?: string
  select?: string
  selectGroupedNumber?: string
  selectMeasurement?: string
  selectMore?: (args: { count: number }) => string
  selectOne?: string
  selectPercent?: string
  selected?: (args: { count: number }) => string
  selectedDay?: string
  time?: string
  timeUnavailable?: string
  today?: string
  tooManySelections?: string
  updatingOptions?: string
  year?: string
  selectedCountLabel?: string
}

/** Settings for a UI subtree. Omitted values inherit from the closest provider. */
export interface UiLocaleProviderProps {
  /** Language of built-in messages, e.g. ru or en. */
  lang?: string
  /** Regional format for dates and numbers, e.g. en-GB. */
  locale?: string
  /** Overrides for individual messages. Explicit component labels take precedence. */
  messages?: UiMessages
  children: ReactNode
}

const UiLocaleContext = createContext<{
  lang?: string
  locale?: string
  messages: UiMessages
}>({ messages: {} })

/** Set the language, regional format and built-in messages for a UI subtree. */
export function UiLocaleProvider({
  lang,
  locale,
  messages,
  children,
}: UiLocaleProviderProps) {
  const parent = useContext(UiLocaleContext)
  const value = useMemo(
    () => ({
      lang: lang ?? parent.lang,
      locale: locale ?? parent.locale,
      messages: messages
        ? { ...parent.messages, ...messages }
        : parent.messages,
    }),
    [lang, locale, messages, parent],
  )
  return (
    <UiLocaleContext.Provider value={value}>
      {children}
    </UiLocaleContext.Provider>
  )
}

export function useUiMessages() {
  return useContext(UiLocaleContext).messages
}

export const isRussian = (language: string) => /^ru(?:-|$)/i.test(language)

export function useUiLocale(
  ref?: RefObject<Element | null>,
  language?: string,
  dateLocale?: string,
  fallback = 'en',
) {
  const context = useContext(UiLocaleContext)
  // An explicit date locale historically supplies both format and language.
  // A provider's regional format alone must not change the language of commands.
  const explicit = language || context.lang || dateLocale
  const [inherited, setInherited] = useState('')
  useIsomorphicLayoutEffect(() => {
    if (!ref || explicit) return
    const parent = ref.current?.parentElement
    if (!parent) return
    const update = () =>
      setInherited(parent.closest('[lang]')?.getAttribute('lang') ?? '')
    update()
    const observer = new MutationObserver(update)
    for (let node: Element | null = parent; node; node = node.parentElement) {
      observer.observe(node, { attributes: true, attributeFilter: ['lang'] })
    }
    return () => observer.disconnect()
  }, [ref, explicit])
  const lang = explicit || inherited || fallback
  return {
    lang,
    ru: isRussian(lang),
    locale: dateLocale ?? context.locale,
    messages: context.messages,
  }
}
