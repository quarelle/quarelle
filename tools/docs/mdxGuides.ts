import { readFileSync } from 'node:fs'
import { storyIdForExport } from './storyIds.ts'

export type GuideEntry = { path: string; content?: string; summary?: string }

const root = 'https://github.com/quarelle/quarelle/blob/master/docs/ui-kit/'

function walkthrough(mdx: string) {
  const id = mdx.match(/<Meta\b[^>]*\bid="([^"]+)"/)?.[1]
  return mdx
    .split(/<Standard\b[^>]*\/>/)[1]
    ?.replace(/<Canvas\s+of=\{\w+\.(\w+)\}[^>]*\/>/g, (_, name: string) =>
      id ? 'Story ID: ' + storyIdForExport(id, name) : '',
    )
    .trim()
}

// Only project-owned wrappers are resolved. Never execute MDX or read an
// arbitrary import from it. Unrelated pages retain the addon output.
export function resolveGuide(doc: GuideEntry): GuideEntry {
  const path = doc.path.replaceAll('\\', '/').replace(/^\.\//, '')
  const match =
    /^apps\/storybook-ui\/stories\/(?:UI\.(\w+)|(standards|patterns)\/([a-z-]+))\.mdx$/.exec(
      path,
    )
  if (!match || !doc.content) return doc
  const [, component, section, topic] = match
  const relative = component
    ? 'components/' + component + '.md'
    : (section === 'patterns' ? 'patterns/' : '') + topic + '.md'
  const source = readFileSync('docs/ui-kit/' + relative, 'utf8').replaceAll(
    '\r',
    '',
  )
  const parts = source
    .split(/(?=^## )/m)
    .filter(
      part =>
        !/^## (Разработка( и проверка)?|Реализация и проверки|Как изменить и проверить)\n/.test(
          part,
        ),
    )
  const guide = parts.join('').trim()
  const summary = guide
    .split(/\n\n+/)
    .find(p => !p.startsWith('#') && !p.startsWith('<'))
  const extra = component ? '' : walkthrough(doc.content)
  const content = [guide, extra]
    .filter(Boolean)
    .join('\n\n')
    .split(/(^```[^\n]*\n[\s\S]*?^```$)/gm)
    .map((block, i) =>
      i % 2
        ? block
        : block.replace(
            /\]\(((?:[./]|[\w-]+\/)[^()\s]+|[\w-]+\.md(?:#[^()\s]+)?)\)/g,
            (_, target: string) =>
              '](' + new URL(target, root + relative).href + ')',
          ),
    )
    .join('')
  return { ...doc, content, summary: summary?.split('\n')[0] ?? doc.summary }
}
