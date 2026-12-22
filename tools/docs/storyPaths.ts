import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

export const storyRoots = [
  'apps/storybook-grid/stories',
  'apps/storybook-ui/stories',
]
export const supportRoots = [...storyRoots, 'examples/storybook/shared']

export function storyPath(file: string) {
  const paths = supportRoots
    .map(dir => join(dir, file))
    .filter(path => existsSync(path))
  if (paths.length !== 1)
    throw Error(
      'Expected one story source for ' + file + ', found ' + paths.length,
    )
  return paths[0]!
}

export const storyNames = () => storyRoots.flatMap(dir => readdirSync(dir))
