import ts from 'typescript'
import { inlineTranslation } from '../../tools/i18n/usage'
import { fullTextLabel } from '../../libs/grid/labels/src'
import { describe, expect, it, expectTypeOf, vi } from 'vitest'
import type { UiMessages } from '@quarelle/ui'
import { allLabelSets } from '@quarelle/plugins'
import { DEFAULT_LABELS } from '@quarelle/core'
import type {
  GridMessageParameters,
  UiMessageKey,
  UiMessageParameters,
} from '../../examples/localization/messages.generated'
import {
  catalog,
  sources,
  readTranslation,
  type Catalog,
} from '../../tools/i18n/catalog'
import { declarations, lint, revisions } from '../../tools/i18n/lint'
import {
  formatTemplate,
  pickTemplate,
} from '../../libs/runtime/messages/src/templates'
import { uiText } from '../../libs/ui/locale/src/UiLocaleProvider'
import { decimalPlaces, selected } from '../../libs/ui/locale/src/messages'

function sample(): Catalog {
  return {
    args: { rows: { count: 'number', label: 'string' } },
    en: { rows: '{label}: {count} rows', rows_one: '{label}: one row' },
    ru: {
      rows: '{label}: {count}',
      rows_one: '{label}: {count} строка',
      rows_few: '{label}: {count} строки',
      rows_many: '{label}: {count} строк',
    },
    owners: new Map(),
  }
}
describe('Translation checks', () => {
  it('matches shipped owners, including every English variant', () => {
    const c = catalog(sources())
    expect(fullTextLabel).toEqual({
      en: c.en['contextMenu.showFullText'],
      ru: c.ru['contextMenu.showFullText'],
    })
    const expected: Record<string, string> = { ...DEFAULT_LABELS }
    for (const owner of allLabelSets)
      for (const [name, value] of Object.entries(owner.defaults))
        expected[owner.id + '.' + name] = value
    expect(
      Object.fromEntries(
        Object.entries(c.en).filter(([key]) => !key.startsWith('ui.')),
      ),
    ).toEqual(expected)
    expectTypeOf<UiMessageKey>().toEqualTypeOf<keyof UiMessages>()
    expectTypeOf<UiMessageParameters['decimalPlaces']>().toEqualTypeOf<{
      limit: number
      separator: string
    }>()
    expectTypeOf<
      GridMessageParameters['cellSelection.announceCopy']
    >().toEqualTypeOf<{ count: number }>()
    expectTypeOf<
      GridMessageParameters['columnVisibility.transformsKept']
    >().toEqualTypeOf<{ list: readonly string[]; count: number }>()
  })
  it('distinguishes inline translations from dictionary access', () => {
    const test = (expression: string) => {
      const file = ts.createSourceFile(
        'input.ts',
        expression,
        ts.ScriptTarget.Latest,
        true,
      )
      return inlineTranslation(
        (file.statements[0] as ts.ExpressionStatement).expression,
      )
    }
    expect(test("ru ? 'Выбрать' : 'Select'")).toBe(true)
    expect(test('ru ? copy.ru : copy.en')).toBe(false)
  })
  it('rejects duplicate JSON keys before JSON.parse can overwrite them', () => {
    expect(() => readTranslation('{"x":"1","x":"2"}')).toThrow(
      'Duplicate message',
    )
  })
  it('reports missing, orphaned, unused, empty and malformed translations together', () => {
    const c = sample()
    expect(lint(c, new Set(['rows']))).toEqual([])
    delete c.ru.rows_few
    c.ru.rows_one = '{lable}: {count'
    c.ru.unknown = ' '
    c.en.help = 'Help'
    c.args.help = {}
    c.en.help_one = 'Help'
    expect(lint(c, new Set(['missing']))).toEqual(
      expect.arrayContaining([
        'rows unused',
        'missing unknown use',
        'ru rows missing form few',
        'ru rows_one malformed placeholder',
        'ru rows_one unknown parameter lable',
        'ru rows_one missing parameter label',
        'unknown unknown key',
        'ru unknown empty',
        'help missing translation',
        'en help_one plural requires numeric count',
      ]),
    )
  })
  it('invalidates review when a form, source or parameter changes independently of generation', () => {
    const c = sample(),
      initial = revisions(c)
    c.ru.rows = 'Строки: {count} ({label})'
    expect(revisions(c)).toEqual(initial)
    c.en.rows_one = 'One row, {label}'
    expect(revisions(c)).not.toEqual(initial)
    const changed = revisions(c)
    delete c.ru.rows_many
    expect(revisions(c)).not.toEqual(changed)
    const previous = declarations(c)
    c.args.rows.label = 'number'
    expect(declarations(c)).not.toEqual(previous)
  })
  it('reuses formatters and evicts the oldest locale after 64 distinct keys', () => {
    const calls = { NumberFormat: 0, ListFormat: 0, PluralRules: 0 }
    const intl = Object.create(Intl)
    for (const key of Object.keys(calls) as (keyof typeof calls)[]) {
      intl[key] = new Proxy(Intl[key], {
        construct(target, args) {
          calls[key]++
          return Reflect.construct(target, args)
        },
      })
    }
    vi.stubGlobal('Intl', intl)
    function render(index: number) {
      const locale = 'en-x-cache-' + index
      const title = pickTemplate(
        { rows_one: '{count} {items}' },
        'rows',
        1,
        locale,
      )
      return formatTemplate(title!, { count: 1, items: ['A', 'B'] }, locale)
    }
    try {
      for (let i = 0; i < 64; i++) expect(render(i)).toBe('1 A and B')
      render(0)
      expect(Object.values(calls)).toEqual([64, 64, 64])
      render(64)
      render(1)
      expect(Object.values(calls)).toEqual([65, 65, 65])
      expect(render(0)).toBe('1 A and B')
      expect(Object.values(calls)).toEqual([66, 66, 66])
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('uses the language for plural selection and lists and the region for numbers', () => {
    const forms = {
      rows_zero: 'none',
      rows_one: 'one',
      rows_few: 'few',
      rows_many: 'many',
      rows: 'other',
    }
    expect(
      [0, 1, 2, 5, 11, 21, 22, 25, 1.5].map(n =>
        pickTemplate(forms, 'rows', n, 'ru'),
      ),
    ).toEqual([
      'none',
      'one',
      'few',
      'many',
      'many',
      'one',
      'few',
      'many',
      'other',
    ])
    expect(
      formatTemplate(
        '{count} {list} {constructor}',
        { count: 12345, list: ['a', 'b'] },
        'en-US',
        'ru',
      ),
    ).toBe('12,345 a и b {constructor}')
    expect(uiText(selected, true, { count: 12345 }, 'en-US')).toBe(
      'Выбрано 12,345',
    )
    expect(uiText(decimalPlaces, true, { count: 21 })).toBe(
      'До 21 знака после запятой.',
    )
    expect(uiText(decimalPlaces, false, { count: 21 })).toBe(
      'Use at most 21 decimal places.',
    )
  })
})
