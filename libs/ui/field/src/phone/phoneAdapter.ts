import { maskitoTransform } from '@maskito/core'
import { maskitoPhone } from '@maskito/phone'
import countryData from 'intl-tel-input/data'
import metadata from 'libphonenumber-js/min/metadata'
import {
  AsYouType,
  getCountries,
  getCountryCallingCode,
  isSupportedCountry,
  parsePhoneNumberFromString,
} from 'libphonenumber-js/min'

export type PhoneDraft = { raw: string; country?: string; selected?: string }
export type Region = { iso: string; code: string; label: string }
export function regions(lang: string): Region[] {
  const names = new Intl.DisplayNames(lang, { type: 'region' })
  const collator = new Intl.Collator(lang)
  return getCountries()
    .map(iso => ({
      iso,
      label: names.of(iso) ?? iso,
      code: '+' + getCountryCallingCode(iso),
    }))
    .sort((a, b) => collator.compare(a.label, b.label))
}
export function normalize(text: string) {
  const raw = text.replace(/[ ()\u00a0\u202f-]/g, '')
  return /^\+?\d*$/.test(raw) ? raw : undefined
}
// ADR 0289. Use the directory only for display context. The phone parser
// still owns the supported countries, calling codes and submitted numbers.
type PrefixRule = { iso: string; priority: number; areas: readonly string[] }
const plans = new Map<string, PrefixRule[]>()
for (const { iso2, dialCode, priority, areaCodes } of countryData) {
  const iso = iso2.toUpperCase()
  if (!isSupportedCountry(iso) || getCountryCallingCode(iso) !== dialCode)
    continue
  const rules = plans.get(dialCode) ?? []
  rules.push({ iso, priority, areas: areaCodes ?? [] })
  plans.set(dialCode, rules)
}
for (const rules of plans.values())
  rules.sort((a, b) => a.priority - b.priority)

function internationalDraft(raw: string, selected?: string): PhoneDraft {
  const partial = new AsYouType()
  partial.input(raw)
  const code = partial.getCallingCode()
  if (!code) return { raw }
  const digits = raw.slice(1 + code.length)
  const rules = plans.get(code) ?? []
  const manual =
    selected &&
    isSupportedCountry(selected) &&
    getCountryCallingCode(selected) === code
      ? selected
      : undefined
  // Shared NANP service prefixes have no geographic default.
  if (code === '1' && /^8(?:00|22|33|44|55|66|77|8\d)/.test(digits)) {
    return { raw, country: manual, selected: manual }
  }
  const detected = partial.getCountry()
  if (detected)
    return {
      raw,
      country: detected,
      selected: detected === manual ? manual : undefined,
    }

  let longest = 0
  let match: string | undefined
  for (const { iso, areas } of rules) {
    for (const area of areas) {
      if (
        digits.startsWith(area) &&
        (area.length > longest || (area.length === longest && iso === manual))
      ) {
        match = iso
        longest = area.length
      }
    }
  }
  const choice = rules.find(rule => rule.iso === manual)
  const compatible =
    !choice ||
    choice.priority === 0 ||
    !digits ||
    choice.areas.some(area => area.startsWith(digits))
  const country = match ?? (compatible ? manual : undefined) ?? rules[0]?.iso
  return { raw, country, selected: country === manual ? manual : undefined }
}
export function draft(
  raw: string,
  region?: string,
  selected?: string,
): PhoneDraft {
  if (raw.startsWith('+')) return internationalDraft(raw, selected)
  return {
    raw,
    country: region && isSupportedCountry(region) ? region : undefined,
  }
}
function nationalDigits(raw: string) {
  if (!raw.startsWith('+')) return raw
  const partial = new AsYouType()
  partial.input(raw)
  return raw.slice(1 + (partial.getCallingCode()?.length ?? 0))
}
export function replaceCallingCode(
  raw: string,
  selected: string,
  text: string,
) {
  const code = normalize(text)
  if (
    !raw.startsWith('+') ||
    !code ||
    !/^\+\d{1,3}$/.test(code) ||
    nationalDigits(code)
  )
    return
  const digits = nationalDigits(raw)
  if (!digits || normalize(selected) + digits !== raw) return
  return code + digits
}
export function confirmed({ raw, country }: PhoneDraft): string | undefined {
  if (!raw) return ''
  if (normalize(raw) !== raw) return
  const international = raw.startsWith('+')
  if (!international && !country) return
  const number = parsePhoneNumberFromString(raw, {
    extract: false,
    defaultCountry:
      country && isSupportedCountry(country) ? country : undefined,
  })
  if (!number?.isPossible() || (international && number.number !== raw)) return
  return number.number
}
// Convert complete stored numbers only. While typing, keep the exact local draft.
export function storedPhone(raw: string, country?: string): PhoneDraft {
  const local = draft(raw, country)
  if (!raw || raw.startsWith('+')) return local
  const number = confirmed(local)
  return number ? draft(number, country) : local
}
export function selectCountry(raw: string, iso: string): PhoneDraft {
  if (!isSupportedCountry(iso)) return draft(raw)
  return {
    raw: '+' + getCountryCallingCode(iso) + nationalDigits(raw),
    country: iso,
    selected: iso,
  }
}
const internationalMask = maskitoPhone({
  metadata,
  strict: false,
  separator: ' ',
})
export function displayPhone({ raw, country }: PhoneDraft) {
  if (!raw) return ''
  const iso = country && isSupportedCountry(country) ? country : undefined
  if (!iso && !raw.startsWith('+')) return raw
  const mask =
    iso && !raw.startsWith('+')
      ? maskitoPhone({
          metadata,
          strict: true,
          countryIsoCode: iso,
          format: 'NATIONAL',
        })
      : internationalMask
  const formatted = maskitoTransform(raw, mask)
  // The strict mask can strip excess digits. Preserve incomplete edits verbatim.
  if (normalize(formatted) === raw) return formatted
  const fallback = new AsYouType(iso).input(raw)
  return normalize(fallback) === raw ? fallback : raw
}

export function caretAfter(text: string, count: number) {
  if (!count) return 0
  for (let i = 0; i < text.length; i++)
    if (/[+\d]/.test(text.charAt(i)) && !--count) return i + 1
  return text.length
}
