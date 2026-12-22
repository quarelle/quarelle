import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { readTheme } from '../../tools/build/readTheme'

export const themeCss = [
  readTheme(process.cwd()),
  readFileSync(
    join(process.cwd(), 'libs/grid/rendering/src/gridTheme.css'),
    'utf8',
  ),
].join('\n')
