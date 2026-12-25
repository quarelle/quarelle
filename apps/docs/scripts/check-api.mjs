// Строгая проверка справочника API (ADR 0113, DC7, DC15): TypeDoc по конфигу сайта без
// вывода страниц — предупреждение роняет проверку; описание с кириллицей — тоже.
// Запуск из корня: `pnpm run docs:api`.

import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'

import { Application, Converter, LogLevel, normalizePath } from 'typedoc'
import {
  uiDocsApi,
  uiEntry,
  uiSnapshot,
} from '../../../tools/docs/ui-docs-api.ts'

import config from '../typedoc.config.mjs'
import { translateProject } from '../../../tools/docs/api-reference/catalog.ts'

const CYRILLIC = /[А-Яа-яЁё]/

const textOf = comment =>
  comment
    ? [
        ...(comment.summary ?? []),
        ...(comment.blockTags ?? []).flatMap(tag => tag.content),
      ]
        .map(part => part.text)
        .join('')
    : ''

/** Описания справочника с кириллицей: путь отражения и начало текста. */
export const russianComments = project => {
  const found = []
  const seen = new Set()
  const visit = (node, path) => {
    if (!node || typeof node !== 'object' || seen.has(node)) return
    seen.add(node)
    if (Array.isArray(node)) return node.forEach(child => visit(child, path))
    const here = node.name ? `${path}/${node.name}` : path
    const text = textOf(node.comment)
    if (CYRILLIC.test(text)) found.push(`${here}: ${text.slice(0, 80)}`)
    for (const [key, value] of Object.entries(node)) {
      if (key !== 'parent' && value && typeof value === 'object')
        visit(value, here)
    }
  }
  visit(project, '')
  return found
}

// Пути конфига — от папки сайта.
process.chdir(fileURLToPath(new URL('..', import.meta.url)))

const app = await Application.bootstrapWithPlugins({
  ...config,
  options: undefined,
  treatWarningsAsErrors: true,
  logLevel: LogLevel.Warn,
})
// Read the public props from TypeDoc's program, including mapped and inherited
// members that are absent from its serialized reflection tree.
let ui
app.converter.on(Converter.EVENT_BEGIN, context => {
  const program = context.programs.find(candidate =>
    candidate.getSourceFile(uiEntry),
  )
  if (!program) throw new Error('TypeDoc did not load ' + uiEntry)
  ui = uiDocsApi(program)
})
const project = await app.convert()
if (!project) process.exit(1)
if (!isDeepStrictEqual(ui, JSON.parse(readFileSync(uiSnapshot, 'utf8')))) {
  throw new Error(
    'UI API snapshot is stale. Run node tools/docs/ui-docs-api.ts',
  )
}
app.validate(project)
if (app.logger.hasErrors() || app.logger.hasWarnings()) {
  console.error('[docs:api] TypeDoc reported problems — see above')
  process.exit(1)
}
const model = app.serializer.projectToObject(
  project,
  normalizePath(process.cwd()),
)
const russian = russianComments(model)
if (russian.length) {
  console.error(
    `[docs:api] ${russian.length} API descriptions are not in English (ADR 0113, §5a):`,
  )
  for (const line of russian) console.error(`  ${line}`)
  process.exit(1)
}
const { total, translated } = translateProject(model)
console.log(`[docs:api] Russian summaries: ${translated}/${total}`)
console.log(
  '[docs:api] API reference: no warnings, all descriptions in English',
)
