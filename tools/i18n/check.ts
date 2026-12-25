import {
  appendFileSync,
  readFileSync,
  writeFileSync,
  existsSync,
} from 'node:fs'
import { format, resolveConfig } from 'prettier'
import { catalog, sources } from './catalog.ts'
import { declarations, lint, revisions as sourceRevisions } from './lint.ts'
import { readMessages } from './usage.ts'

const files = sources()
const data = catalog(files)
const diagnostics: string[] = []
const used = readMessages(files, data.owners, diagnostics)
const errors = [...diagnostics, ...lint(data, used)]
const invalidCatalog = errors.length > 0

const output = 'examples/localization/messages.generated.ts'
const revisions = 'examples/localization/translation-revisions.json'
const render = async (path: string, text: string) =>
  format(text, { ...(await resolveConfig(path)), filepath: path })
const generated = await render(output, declarations(data))
const current = (path: string) =>
  existsSync(path) ? readFileSync(path, 'utf8').replaceAll('\r\n', '\n') : ''
const [mode, ...review] = process.argv.slice(2)
if (mode === '--generate') writeFileSync(output, generated)
else if (current(output) !== generated)
  errors.push('Outdated declarations. Run pnpm run i18n:generate')

const approved: Record<string, string> = JSON.parse(current(revisions) || '{}')
const pending = new Set(review)
const next: Record<string, string> = {}
const hashes = sourceRevisions(data)
for (const [key, hash] of Object.entries(hashes)) {
  if (mode === '--review' && pending.delete(key)) approved[key] = hash
  if (approved[key] !== hash)
    errors.push(
      key + ' source or plural forms changed. Review Russian translation',
    )
  if (approved[key]) next[key] = approved[key]
}
if (mode === '--review') {
  if (invalidCatalog)
    throw Error('Fix catalog errors before accepting translations')
  for (const key of pending)
    if (!Object.hasOwn(approved, key)) throw Error('Unknown key ' + key)
  writeFileSync(revisions, await render(revisions, JSON.stringify(next)))
} else
  for (const key of Object.keys(approved))
    if (!Object.hasOwn(hashes, key)) errors.push(key + ' obsolete review entry')
const report = [
  '### Quarelle i18n',
  '',
  '| Area | Keys | EN templates | RU templates |',
  '| --- | ---: | ---: | ---: |',
]
for (const area of ['Core', 'Plugins', 'UI Kit']) {
  const count = (d: object) =>
    Object.keys(d).filter(
      key =>
        (key.startsWith('ui.')
          ? 'UI Kit'
          : key.includes('.')
            ? 'Plugins'
            : 'Core') === area,
    ).length
  report.push(
    '| ' +
      [area, count(data.args), count(data.en), count(data.ru)].join(' | ') +
      ' |',
  )
}
report.push('', 'Diagnostics — ' + errors.length)
console.log(report.join('\n'))
if (process.env.GITHUB_STEP_SUMMARY)
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, report.join('\n') + '\n')
for (const error of errors) console.error(error)
if (errors.length) process.exitCode = 1
