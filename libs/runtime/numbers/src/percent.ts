// Number может печататься с экспонентой. Для шага нужна десятичная запись.
export function plain(value: string | number) {
  if (typeof value === 'string') return value
  const [base, exponent] = Math.abs(value).toString().split('e')
  if (!exponent) return String(value)
  const digits = base!.replace('.', '')
  const point = 1 + Number(exponent)
  const sign = value < 0 ? '-' : ''
  if (point <= 0) return sign + '0.' + '0'.repeat(-point) + digits
  if (point >= digits.length) return sign + digits.padEnd(point, '0')
  return sign + digits.slice(0, point) + '.' + digits.slice(point)
}

// ADR 0282. Preserve decimal scale without multiplying a float by 100.
export function shiftPercent(text: string, direction: 'display' | 'store') {
  if (!/^[+-]?[0-9]+(?:[.][0-9]+)?$/.test(text)) return text
  const sign = text.startsWith('-') ? '-' : ''
  const [whole, fraction = ''] = text.replace(/^[+-]/, '').split('.')
  const digits = whole! + fraction
  const point = whole!.length + (direction === 'display' ? 2 : -2)
  const integer =
    point <= 0
      ? '0'
      : digits
          .slice(0, point)
          .padEnd(point, '0')
          .replace(/^0+(?=[0-9])/, '')
  const rest = point < 0 ? '0'.repeat(-point) + digits : digits.slice(point)
  return sign + integer + (rest ? '.' + rest : '')
}
