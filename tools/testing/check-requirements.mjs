// Сверка «требование ↔ тест» (ADR 0043, TQ10): у каждого требования принятого ADR
// ровно один тест с его ID, у каждого ID в имени теста есть требование. Расхождения
// на момент принятия — в requirements-baseline.json; список только сокращается.
// Требования записей, перенесённых в handbook, лежат в migrated-records.json.
// Запуск: `pnpm run check:requirements`.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import {
  compareWithBaseline,
  findProblems,
  parseStoryRequirements,
  parseTestNames,
} from './requirements.ts'
import { listSources, readRequirements } from './requirementSources.ts'

const root = process.cwd()
const tracked = (...patterns) => listSources(root, patterns)
const read = file => readFileSync(resolve(root, file), 'utf8')

const requirements = readRequirements(root)
const tests = [
  ...tracked(
    'libs/*.test.ts',
    'libs/*.test.tsx',
    'tests/*.test.ts',
    'tests/*.test.tsx',
    'apps/storybook-*/*.test.ts',
    'apps/storybook-*/*.test.tsx',
    'tools/storybook/*.test.ts',
    'tools/storybook/*.test.tsx',
    'apps/docs/scripts/*.test.mjs',
    'apps/docs/tests/*.test.ts',
  ).flatMap(file => parseTestNames(read(file), file)),
  // Истории каталога с `parameters.requirements` (ADR 0093, VR12).
  ...tracked(
    'apps/storybook-*/*.stories.tsx',
    'tools/storybook/*.stories.tsx',
  ).flatMap(file => parseStoryRequirements(read(file), file)),
]
const baseline = JSON.parse(read('tools/testing/requirements-baseline.json'))
const problems = findProblems(requirements, tests)
const { fresh, stale } = compareWithBaseline(problems, baseline)
for (const entry of baseline) {
  if (entry.kind === 'missing')
    console.warn('[check-requirements] %s — %s', entry.id, entry.reason)
}

const LABEL = {
  missing: 'нет теста',
  duplicate: 'больше одного теста',
  unknown: 'тест ссылается на несуществующий ID',
  collision: 'ID определён в нескольких ADR',
  reference: 'ссылка → на требование без теста или несуществующее',
  planned: 'тест есть, а вид — «этап N»: этап сделан, смените вид',
}

if (process.argv.includes('--list')) {
  for (const p of problems) console.log(`${p.kind}\t${p.id}\t${p.detail}`)
  process.exit(0)
}

for (const p of fresh) {
  console.error(`[check-requirements] ${p.id}: ${LABEL[p.kind]} — ${p.detail}`)
}
for (const entry of stale) {
  console.error(
    `[check-requirements] ${entry.id}: запись базы «${LABEL[entry.kind]}» больше не расходится — удалите её из tools/testing/requirements-baseline.json`,
  )
}
if (fresh.length || stale.length) process.exit(1)

console.log(
  `[check-requirements] OK — требований ${new Set(requirements.map(r => r.id)).size}, ID в тестах ${new Set(tests.map(t => t.id)).size}, известных расхождений ${baseline.length}`,
)
