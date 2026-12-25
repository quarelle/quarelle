import { SourceMap } from 'node:module'
import { expect, it } from 'vitest'

import { replaceSpecifier } from '../../tools/build/sourceMapColumns'

function payload() {
  return {
    version: 3,
    file: 'entry.js',
    sourceRoot: '',
    sources: ['entry.ts'],
    sourcesContent: ['first\nabcdef\nlast'],
    names: [],
    // Second line has original/generated columns 0, 3 and 6.
    mappings: 'AAAA;AACA,GAAG,GAAG;AACN',
  }
}

it('keeps positions across imports rewritten right to left on one line', () => {
  const map = payload()
  const code = 'first\nabcdef\nlast'
  const replacement = '@quarelle/core-runtime/internal/field-deps/12'
  replaceSpecifier(map, code, 9, 12, replacement)
  replaceSpecifier(map, code, 6, 9, 'x')
  const result = new SourceMap(map)
  expect(result.findEntry(1, 1)).toMatchObject({
    originalLine: 1,
    originalColumn: 3,
    generatedColumn: 1,
  })
  expect(result.findEntry(1, 1 + replacement.length)).toMatchObject({
    originalLine: 1,
    originalColumn: 6,
    generatedColumn: 1 + replacement.length,
  })
  expect(result.findEntry(2, 0)).toMatchObject({
    originalLine: 2,
    originalColumn: 0,
  })
})

it('preserves unmapped lines and rejects unsupported edits', () => {
  const map = payload()
  map.mappings = 'AAAA;;AACA'
  replaceSpecifier(map, 'a\nb\nc', 2, 3, 'longer')
  expect(map.mappings).toBe('AAAA;;AACA')
  expect(() => replaceSpecifier(map, 'a\nb', 0, 2, 'x')).toThrow('single-line')
  map.mappings = '!'
  expect(() => replaceSpecifier(map, 'a', 0, 1, 'x')).toThrow('segment')
})
