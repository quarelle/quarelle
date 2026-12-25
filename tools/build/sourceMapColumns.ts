const alphabet =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

// Only the first field of a source map segment is a generated-column delta.
// Replacing an import string never changes lines or the original positions.
export function replaceSpecifier(
  map: { mappings: string } | null,
  code: string,
  start: number,
  end: number,
  next: string,
) {
  if (!map) return
  const prefix = code.slice(0, start)
  const line = prefix.split('\n').length - 1
  const column = start - prefix.lastIndexOf('\n') - 1
  if (next.includes('\n') || code.slice(start, end).includes('\n'))
    throw Error('Expected single-line import')
  const lines = map.mappings.split(';')
  if (!lines[line]) return
  let before = 0
  let after = 0
  lines[line] = lines[line]
    .split(',')
    .map(segment => {
      let n = 0
      let scale = 1
      let i = 0
      let digit: number
      do {
        digit = alphabet.indexOf(segment[i++])
        if (digit < 0 || i > 7) throw Error('Invalid source map segment')
        n += (digit % 32) * scale
        scale *= 32
      } while (digit >= 32)
      if (n % 2) throw Error('Negative generated column delta')
      before += n / 2
      const offset = before - column
      let shifted = before
      if (offset >= end - start) shifted += next.length - (end - start)
      else if (offset >= 0) shifted = column + Math.min(offset, next.length - 1)
      let delta = (shifted - after) * 2
      after = shifted
      let encoded = ''
      do {
        encoded += alphabet[(delta % 32) + (delta >= 32 ? 32 : 0)]
        delta = Math.floor(delta / 32)
      } while (delta)
      return encoded + segment.slice(i)
    })
    .join(',')
  map.mappings = lines.join(';')
}
