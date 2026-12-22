import { publicEntries } from './tools/build/publicEntries.ts'
import { fileURLToPath } from 'node:url'

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const resolvePath = (path: string) =>
  fileURLToPath(new URL(path, import.meta.url))

export default defineConfig({
  resolve: {
    alias: {
      ...publicEntries,
      'use-sync-external-store/shim/with-selector.js': resolvePath(
        'libs/runtime/react/src/useSyncExternalStore',
      ),
      'use-sync-external-store/shim/with-selector': resolvePath(
        'libs/runtime/react/src/useSyncExternalStore',
      ),
      'use-sync-external-store/shim/index.js': resolvePath(
        'libs/runtime/react/src/useSyncExternalStore',
      ),
      'use-sync-external-store/shim': resolvePath(
        'libs/runtime/react/src/useSyncExternalStore',
      ),
    },
  },
  plugins: [react()],
})
