import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'

const SPECIFIER =
  /(\bfrom\s*|\bimport\s*\(\s*|\bdeclare module\s*)(['"])(\.{1,2}(?:\/[^'"]*)?)\2/g

const SOURCE_EXTENSIONS = ['.ts', '.tsx', '.d.ts']

/**
 * Дописывает к относительным импортам декларации `.js` (модуль-файл) или `/index.js`
 * (папка с `index`). `sourceDir` — папка исходника этой декларации.
 */
export const withExtensions = (content: string, sourceDir: string): string =>
  content.replace(
    SPECIFIER,
    (match, head: string, quote: string, spec: string) => {
      if (/\.(c|m)?js$|\.css$/.test(spec)) return match
      const base = resolve(sourceDir, spec)
      const isFile = SOURCE_EXTENSIONS.some(ext => existsSync(base + ext))
      const isFolder =
        !isFile &&
        ['index.ts', 'index.tsx'].some(name => existsSync(join(base, name)))
      const target = isFolder ? `${spec}/index.js` : `${spec}.js`
      return `${head}${quote}${target}${quote}`
    },
  )
