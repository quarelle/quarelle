import { describe, expect, it } from 'vitest'
import {
  translatedParts,
  translateProject,
} from '../../../tools/docs/api-reference/catalog'
import {
  descriptions,
  groups,
  tags,
} from '../../../tools/docs/api-reference/ru'
import { labels } from '../../../tools/docs/api-reference/labels'

const text = (value: string) => ({ kind: 'text', text: value })
function model() {
  return {
    children: Object.entries(descriptions).map(([name, entries]) => ({
      name,
      groups: [{ title: 'Properties' }],
      children: Object.keys(entries).map(source => ({
        comment: { summary: [text(source)] },
      })),
      tokens:
        name === 'core'
          ? Object.keys(labels).map(label => ({
              comment: {
                summary: [
                  text(label + '. Base: '),
                  { kind: 'code', text: '`0`' },
                  text('.'),
                ],
              },
            }))
          : [],
      comment: {
        blockTags: Object.keys(tags).map(key => ({ content: [text(key)] })),
      },
    })),
  }
}

describe('TypeDoc Russian edition', () => {
  it('preserves link targets and code nodes when translating a comment', () => {
    const link = {
      kind: 'inline-tag',
      text: 'DataGrid',
      target: 243,
      tag: '@link',
    }
    const code = { kind: 'code', text: '`true`' }
    const parts = [text('Pass '), code, text(' to '), link]
    const result = translatedParts(parts, 'Передайте `true` в DataGrid')
    expect(result).toEqual([text('Передайте '), code, text(' в '), link])
    expect(result.at(-1)).toBe(link)
    expect(() =>
      translatedParts(parts, 'Передайте значение в DataGrid'),
    ).toThrow('Missing API code')
  })
  it('matches wrapped code against a normalized key and preserves the original node', () => {
    const code = {
      kind: 'code',
      text: '`{ rowSortingFeature,\n  sortedRowModel }`',
    }
    expect(
      translatedParts(
        [code],
        'Пример `{ rowSortingFeature, sortedRowModel }`.',
      ),
    ).toEqual([text('Пример '), code, text('.')])
  })
  it.each(['core', 'plugins', 'ui'])(
    'rejects missing descriptions in %s',
    owner => {
      const input = model()
      const module = input.children.find(item => item.name === owner)!
      module.children.push({ comment: { summary: [text('New feature.')] } })
      expect(() => translateProject(input)).toThrow(
        'Missing Russian translation for ' + owner + ': New feature.',
      )
    },
  )
  it('translates all descriptions and localizes headings', () => {
    const input = model()
    const core = input.children[0]
    const counts = translateProject(input)
    expect(counts.translated).toBe(counts.total)
    expect(core.groups[0].title).toBe(groups.Properties)
    expect(core.tokens[0].comment.summary[1]).toEqual({
      kind: 'code',
      text: '`0`',
    })
  })
  it('rejects stale translations and package loss', () => {
    const stale = model()
    stale.children[0].children.shift()
    expect(() => translateProject(stale)).toThrow('Stale API translations')
    const lost = model()
    lost.children.pop()
    expect(() => translateProject(lost)).toThrow('Missing API packages')
  })
})
