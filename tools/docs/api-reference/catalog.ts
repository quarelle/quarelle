import { uiPages } from '../ui-reference/ru.ts'
import type { Translation } from '../ui-reference/types.ts'
import schema from '../ui-reference/schema.json' with { type: 'json' }
import { descriptions, groups, tags } from './ru.ts'
import { labels } from './labels.ts'

type Part = { kind: string; text: string }
type Owner = keyof typeof descriptions

export const normalize = (text: string) => text.replace(/\s+/g, ' ').trim()

// An identical source phrase may have several translations in different controls.
const candidates = new Map<string, Set<string>>()
for (const page of Object.values(uiPages)) {
  for (const [section, fields] of Object.entries(page)) {
    const props: Record<string, { description: string }> =
      schema[section as keyof typeof schema]
    for (const [name, value] of Object.entries<Translation>(fields)) {
      const key = normalize(props[name].description)
      const versions = candidates.get(key) ?? new Set<string>()
      versions.add(typeof value === 'string' ? value : value[0])
      candidates.set(key, versions)
    }
  }
}

export function translatedParts(parts: Part[], target: string) {
  const result: Part[] = []
  let offset = 0
  for (const part of parts) {
    if (part.kind === 'text') continue
    // Catalog keys fold line wraps. Keep the actual TypeDoc node verbatim.
    const literal = normalize(part.text)
    const at = target.indexOf(literal, offset)
    if (!literal || at < 0)
      throw new Error(
        'Missing API code or link: ' + part.text + ' in ' + target,
      )
    if (at > offset)
      result.push({ kind: 'text', text: target.slice(offset, at) })
    result.push(part)
    offset = at + literal.length
  }
  if (offset < target.length)
    result.push({ kind: 'text', text: target.slice(offset) })
  return result
}

export function translateProject(project: { children?: { name: string }[] }) {
  const counts = { total: 0, translated: 0 }
  const tokens = new Set(Object.keys(labels))
  const unusedTags = new Set(Object.keys(tags))
  const packages = new Set(Object.keys(descriptions))
  for (const module of project.children ?? []) {
    if (!packages.delete(module.name))
      throw new Error('Unknown or duplicate API module ' + module.name)
    const owner = module.name as Owner
    const catalog: Record<string, string> = descriptions[owner]
    const unused = new Set(Object.keys(catalog))
    function visit(node: unknown) {
      if (!node || typeof node !== 'object') return
      const { comment, groups: headings } = node as {
        comment?: { summary?: Part[]; blockTags?: { content: Part[] }[] }
        groups?: { title: string }[]
      }
      for (const group of headings ?? [])
        if (Object.hasOwn(groups, group.title))
          group.title = groups[group.title]
      for (const tag of comment?.blockTags ?? []) {
        const key = normalize(tag.content.map(p => p.text).join(''))
        if (Object.hasOwn(tags, key)) {
          unusedTags.delete(key)
          tag.content = translatedParts(tag.content, tags[key])
        }
      }
      if (comment?.summary?.length) {
        const parts = comment.summary
        const source = normalize(parts.map(p => p.text).join(''))
        counts.total++
        const options = owner === 'ui' ? candidates.get(source) : undefined
        const explicit = Object.hasOwn(catalog, source)
        const token =
          /^(.+?)\. Base: (`.*`)\.( Varies by theme or state\.)?$/.exec(source)
        let target = explicit
          ? catalog[source]
          : options?.size === 1
            ? [...options][0]
            : undefined
        if (token && Object.hasOwn(labels, token[1])) {
          tokens.delete(token[1])
          target =
            labels[token[1]] +
            '. Базовое значение — ' +
            token[2] +
            '.' +
            (token[3] ? ' Зависит от темы или состояния.' : '')
        }
        if (explicit) unused.delete(source)
        if (!target || !/[а-яё]/i.test(target))
          throw new Error(
            'Missing Russian translation for ' + owner + ': ' + source,
          )
        comment.summary = translatedParts(parts, target)
        counts.translated++
      }
      for (const value of Object.values(node)) visit(value)
    }
    visit(module)
    if (unused.size)
      throw new Error(
        'Stale API translations for ' + owner + ': ' + [...unused].join('\n'),
      )
  }
  if (packages.size)
    throw new Error('Missing API packages: ' + [...packages].join(', '))
  if (unusedTags.size)
    throw new Error('Stale tag translations: ' + [...unusedTags].join(', '))
  if (tokens.size)
    throw new Error('Stale token translations: ' + [...tokens].join(', '))
  return counts
}
