export function measureForms(
  locale: string,
  unit: string,
  unitDisplay: 'short' | 'long' | 'narrow' = 'short',
) {
  let formatter: Intl.NumberFormat
  try {
    formatter = new Intl.NumberFormat(locale, {
      style: 'unit',
      unit,
      unitDisplay,
      maximumFractionDigits: 20,
    })
  } catch {
    return null
  }
  // Collect forms for singular, few, many and fractional values in ru-RU and en-US.
  function suffix(value: number | bigint) {
    return formatter
      .formatToParts(value)
      .filter(part => part.type === 'literal' || part.type === 'unit')
      .map(part => part.value)
      .join('')
  }
  const forms = [...new Set([1, 2, 5, 1.5].map(suffix))]
  const tokens = forms
    .map(form => form.trim())
    .sort((a, b) => b.length - a.length)
  return { forms, tokens, suffix }
}
