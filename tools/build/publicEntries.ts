import { fileURLToPath } from 'node:url'

// Resolve public imports to the same module graph as internal fixtures.
export const publicEntries = {
  '@quarelle/core': fileURLToPath(
    new URL('../../packages/core/src/index.ts', import.meta.url),
  ),
  '@quarelle/plugins': fileURLToPath(
    new URL('../../packages/plugins/src/index.ts', import.meta.url),
  ),
  '@quarelle/ui': fileURLToPath(
    new URL('../../packages/ui/src/index.ts', import.meta.url),
  ),
}
