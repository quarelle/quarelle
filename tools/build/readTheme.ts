import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** Source text for the API reference and static checks, before Vite minification. */
export function readTheme(root: string) {
  const ui = join(root, 'libs/ui/theme/src')
  return readFileSync(join(ui, 'theme.css'), 'utf8').replace(
    /^@import ['"]((?:\.\.\/)+[\w-]+\/src\/tokens\.css)['"];/gm,
    (_, file: string) => readFileSync(join(ui, file), 'utf8'),
  )
}
