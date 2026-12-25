import {
  formatTemplate,
  pickTemplate,
} from '../../../runtime/messages/src/templates'
import { LocaleContext } from '../../../runtime/react/src/localeContext'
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
  /** Regional format for dates and times, overriding locale. */
  dateLocale?: string
  /** IANA time zone for calendar days and instants. Defaults to the environment. */
  timeZone?: string
  /** Overrides for individual messages. Explicit component labels take precedence. */
  messages?: UiMessages
  children: ReactNode
}

const UiMessagesContext = createContext<UiMessages>({})

/** Set the language, regional format and built-in messages for a UI subtree. */
export function UiLocaleProvider({
  lang,
  locale,
  dateLocale,
  timeZone,
  messages,
  children,
}: UiLocaleProviderProps) {
  const parent = useContext(LocaleContext)
  const inherited = useUiMessages()
  const value = useMemo(
    () => ({
      lang: lang ?? parent.lang,
      locale: locale ?? parent.locale,
      dateLocale: dateLocale ?? parent.dateLocale,
      timeZone: timeZone ?? parent.timeZone,
    }),
    [lang, locale, dateLocale, timeZone, parent],
  )
  const texts = useMemo(
    () => (messages ? { ...inherited, ...messages } : inherited),
    [inherited, messages],
  )
  return (
    <LocaleContext.Provider value={value}>
      <UiMessagesContext.Provider value={texts}>
        {children}
      </UiMessagesContext.Provider>
    </LocaleContext.Provider>
  )
}

export function useUiMessages() {
  return useContext(UiMessagesContext)
}

export const isRussian = (language: string) => /^ru(?:-|$)/i.test(language)

export function useUiLocale(
  ref?: RefObject<Element | null>,
  language?: string,
) {
  const context = useContext(LocaleContext)
  const messages = useUiMessages()
  const explicit = language || context.lang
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
  const lang = explicit || inherited || 'en'
  return {
    lang,
    ru: isRussian(lang),
    locale: context.locale,
    dateLocale: context.dateLocale ?? context.locale,
    timeZone: context.timeZone,
    messages,
  }
}

type Slots<S extends string> = S extends `${string}{${infer Key}}${infer Tail}`
  ? Key | Slots<Tail>
  : never

/** Internal fallback. Overrides keep the original, unformatted arguments. */
export function uiText<const T extends { en: string; ru: string }>(
  templates: T,
  russian: boolean,
  ...args: [Slots<T['en']>] extends [never]
    ? []
    : [params: Record<Slots<T['en']>, string | number>, locale?: string]
) {
  const lang = russian ? 'ru' : 'en'
  const params: Record<string, string | number> | undefined = args[0]
  if (!params) return templates[lang]
  const template =
    pickTemplate(templates, lang, params.count, lang) ?? templates[lang]
  return formatTemplate(
    template,
    params,
    args[1] ?? (russian ? 'ru-RU' : 'en-US'),
    lang,
  )
}
