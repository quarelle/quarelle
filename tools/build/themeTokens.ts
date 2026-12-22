import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import postcss from 'postcss'
import { readTheme } from './readTheme.ts'

export interface ThemeToken {
  name: string
  owner: 'ui' | 'grid'
  base: string
  varies: boolean
  numeric: boolean
}

// React leaves custom properties unitless. Do not infer units from a fallback or var().
const unitless =
  /^--qrl-comp-(?:z-index-.+|(?:.+-)?opacity|.+-font-weight|text-line-height|skeleton-wave-tilt|pending-wave-limit)$/

/** ADR 0454. Read declarations only, never references or runtime layout variables. */
export function themeTokens(root: string): ThemeToken[] {
  const tokens = new Map<string, ThemeToken>()
  function collect(owner: ThemeToken['owner'], css: string) {
    const sheet = postcss.parse(css)
    sheet.walkAtRules('import', rule => {
      throw rule.error('Unresolved theme import')
    })
    sheet.walkDecls(/^--qrl-(sys|comp)-/, declaration => {
      const name = declaration.prop
      const value = declaration.value.replace(/\s+/g, ' ').trim()
      const previous = tokens.get(name)
      if (previous) {
        if (previous.owner !== owner)
          throw declaration.error('Duplicate token owner: ' + name)
        if (previous.base !== value) previous.varies = true
        return
      }
      tokens.set(name, {
        name,
        owner,
        base: value,
        varies: false,
        numeric: unitless.test(name),
      })
    })
  }
  collect('ui', readTheme(root))
  collect(
    'grid',
    readFileSync(join(root, 'libs/grid/rendering/src/gridTheme.css'), 'utf8'),
  )
  return [...tokens.values()].sort((a, b) => (a.name < b.name ? -1 : 1))
}
