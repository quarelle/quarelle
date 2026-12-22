import { readFileSync, readdirSync } from 'node:fs'
import { packageNames } from '../workspace/workspacePackages.ts'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

// ADR 0474. Inspect the emitted assets without publishing a second copy.
export function readBuiltCss() {
  return packageNames
    .map(name => {
      const dist = fileURLToPath(
        new URL('../../packages/' + name + '/dist/', import.meta.url),
      )
      const files = readdirSync(dist, { recursive: true }).filter(file =>
        file.endsWith('.css'),
      )
      if (!files.length)
        throw new Error('No CSS assets in dist. Run pnpm run build first.')
      if (files.includes('style.css'))
        throw new Error('Unexpected dist/style.css')
      return files
        .map(file => readFileSync(join(dist, file), 'utf8'))
        .join('\n')
    })
    .join('\n')
}
