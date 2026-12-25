// Id историй публичной сборки Storybook (ADR 0113, DC11; ADR 0117 §8): без `*.dev` и
// `*.vr`. Id считается как у индексатора CSF — id или заголовок меты и имя экспорта.

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { storyNameFromExport, toId } from 'storybook/internal/csf'

export const storyIdForExport = (component: string, name: string) =>
  toId(component, storyNameFromExport(name))

export const publicStoryIds = (
  root: string,
  app: 'grid' | 'ui',
): Set<string> => {
  const ids = new Set<string>()
  const STORIES = 'apps/storybook-' + app + '/stories'
  for (const file of readdirSync(join(root, STORIES))) {
    if (
      !file.endsWith('.stories.tsx') ||
      (app === 'grid' && file.startsWith('UI.')) ||
      /\.(dev|vr)\.stories\.tsx$/.test(file)
    )
      continue
    const source = readFileSync(join(root, STORIES, file), 'utf8')
    const metadata = source.match(
      /^ {2}title: '([^']+)',(?:\r?\n {2}id: '([^']+)')?/m,
    )
    const componentId = metadata?.[2] ?? metadata?.[1]
    if (!componentId) continue
    for (const match of source.matchAll(/^export const (\w+)/gm)) {
      ids.add(storyIdForExport(componentId, match[1]))
    }
  }
  return ids
}
