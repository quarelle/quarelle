import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { sourceProjects } from './sourceCatalog.mjs'
export { sourceProjects }
export const workspaceRoot = fileURLToPath(new URL('../../', import.meta.url))
export function readSourceProjects() {
  return Object.entries(sourceProjects)
    .map(([name, project]) => {
      const config = new URL(
        '../../' + project.root + '/project.json',
        import.meta.url,
      )
      const { tags } = JSON.parse(readFileSync(config, 'utf8'))
      return { ...project, name, tags }
    })
    .sort((a, b) => b.root.length - a.root.length)
}

// Only these pairs of source tags are valid. A permitted layer is never
// sufficient without the exact project dependency in the reviewed catalog.
const directions = {
  'runtime:adapter': [],
  'grid:contract': [],
  'runtime:model': [],
  'grid:model': ['runtime:model'],
  'grid:adapter': ['grid:model'],
  'grid:engine': [
    'runtime:adapter',
    'grid:contract',
    'grid:model',
    'grid:adapter',
  ],
  'grid:view': [
    'grid:engine',
    'grid:contract',
    'grid:model',
    'runtime:adapter',
    'ui:adapter',
    'ui:view',
    'ui:widget',
  ],
  'ui:model': [],
  'ui:adapter': ['runtime:model', 'runtime:adapter', 'ui:adapter'],
  'ui:view': ['runtime:adapter', 'ui:model', 'ui:adapter', 'ui:view'],
  'ui:widget': [
    'runtime:adapter',
    'ui:model',
    'ui:adapter',
    'ui:view',
    'ui:widget',
  ],
  'plugins:support': [
    'runtime:adapter',
    'grid:contract',
    'grid:model',
    'grid:engine',
    'grid:view',
    'ui:adapter',
    'ui:view',
    'ui:widget',
    'plugins:support',
  ],
  'plugins:feature': [
    'runtime:adapter',
    'grid:contract',
    'grid:model',
    'grid:engine',
    'grid:view',
    'ui:adapter',
    'ui:view',
    'ui:widget',
    'plugins:support',
    'plugins:feature',
  ],
}
function role({ tags }) {
  const scope = tags.find(t => t.startsWith('scope:'))
  const layer = tags.find(t => t.startsWith('layer:'))
  if (tags.length !== 3 || !tags.includes('kind:source') || !scope || !layer)
    return null
  return scope.slice(6) + ':' + layer.slice(6)
}
export const validSourceProject = project =>
  Object.hasOwn(directions, role(project))
export function allowsSourceDependency(from, to) {
  return (
    !!directions[role(from)]?.includes(role(to)) &&
    from.dependencies.includes(to.name)
  )
}
