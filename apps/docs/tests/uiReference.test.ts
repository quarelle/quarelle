import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ReferenceTable } from '../../../tools/docs/ui-reference/ReferenceTable'
import { pageSections } from '../src/lib/uiReference'
import {
  referenceSections,
  sectionsForExport,
  uiPages,
} from '../../../tools/docs/ui-reference'
import schema from '../../../tools/docs/ui-reference/schema.json'

describe('UI reference shared by TypeDoc pages and Storybook', () => {
  it('only adds translated tables to matching UI exports', () => {
    const data = { title: 'Button' }
    expect(pageSections({ id: 'api/ui/variables/button', data })).toBe(
      uiPages.Button,
    )
    expect(pageSections({ id: 'ru/api/ui/variables/button', data })).toBe(
      uiPages.Button,
    )
    expect(
      pageSections({ id: 'api/core/functions/button', data }),
    ).toBeUndefined()
    expect(
      pageSections({ id: 'api/ui/functions/other', data: { title: 'Other' } }),
    ).toBeUndefined()
  })

  it.each(['ru', 'en'] as const)(
    'renders localized headers and intact types in %s',
    locale => {
      const render = (sections: (typeof uiPages)[keyof typeof uiPages]) =>
        renderToStaticMarkup(
          createElement(ReferenceTable, { sections, locale }),
        )
      const html = render(uiPages.NumberField)
      expect(html).toContain(
        locale === 'ru' ? 'Описание и тип' : 'Description and type',
      )
      expect(html).toContain('<code>null | number</code>')
      expect(html).toContain(`data-api-prop="${locale}:NumberField.step"`)
      for (const [component, key] of [
        [uiPages.CheckboxGroup, 'K'],
        [uiPages.RadioGroup, 'Value'],
      ] as const) {
        const group = render(component)
        expect(group).toContain(locale === 'ru' ? 'Полный тип' : 'Full type')
        expect(group).toContain(`<code>Serialize&lt;${key}&gt;</code>`)
        expect(group).toContain('<code>children</code>*')
      }
    },
  )

  it('preserves every member, signature and required flag across languages', () => {
    const seen: string[] = []
    for (const [component, sections] of Object.entries(uiPages)) {
      const page = sectionsForExport(component)!
      const english = referenceSections(page, 'en')
      const russian = referenceSections(sections, 'ru')
      for (const [index, group] of english.entries()) {
        seen.push(group.key)
        const translated = russian[index]
        expect(translated.key).toBe(group.key)
        const fields = schema[group.key]
        expect(group.rows.map(row => row.name).sort()).toEqual(
          Object.keys(fields).sort(),
        )
        for (const [position, row] of group.rows.entries()) {
          const ru = translated.rows[position]
          const { description, defaultValue, ...signature } = row
          expect(ru).toMatchObject(signature)
          expect(description.trim()).toBeTruthy()
          expect(ru.description.trim()).toBeTruthy()
          if (defaultValue === undefined)
            expect(ru.defaultValue).toBeUndefined()
          else expect(ru.defaultValue?.trim()).toBeTruthy()
        }
      }
    }
    expect(seen.sort()).toEqual(Object.keys(schema).sort())
  })

  it('localizes contextual defaults, preserves literals and handles secondary exports', () => {
    const prop = (component: string, name: string, locale: 'ru' | 'en') =>
      referenceSections(sectionsForExport(component)!, locale)[0].rows.find(
        r => r.name === name,
      )!
    expect(prop('NumberField', 'step', 'ru').defaultValue).toContain('процент')
    expect(prop('NumberField', 'step', 'en').defaultValue).toContain('percent')
    expect(prop('Button', 'variant', 'ru').defaultValue).toBe("'outline'")
    expect(prop('SearchField', 'defaultValue', 'en').defaultValue).toBe("''")
    expect(prop('FieldError', 'compact', 'ru').description).toMatch(/[а-я]/i)
    expect(sectionsForExport('useNestedPopupRef')).toBeUndefined()
  })
})
