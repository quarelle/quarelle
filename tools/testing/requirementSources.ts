// Источники сверки «требование ↔ тест» (ADR 0043, TQ10–TQ11): файлы рабочего дерева.
// Ввод-вывод вынесен сюда из check-requirements.mjs, чтобы его можно было проверить.

import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { parseRequirements, type Requirement } from './requirements.ts'

/**
 * Файлы рабочего дерева по шаблонам git: отслеживаемые и новые неигнорируемые. Индекс
 * помнит и удалённые, но ещё не проиндексированные файлы — их на диске нет, и сверка их
 * не читает (TQ11).
 */
export const listSources = (root: string, patterns: string[]): string[] =>
  execFileSync(
    'git',
    ['ls-files', '--cached', '--others', '--exclude-standard', ...patterns],
    { cwd: root, encoding: 'utf8' },
  )
    .split('\n')
    .filter(Boolean)
    .filter(file => existsSync(resolve(root, file)))

/** Требования и сценарии записей, которые перенесены в handbook и удалены. */
const MIGRATED = 'tools/testing/migrated-records.json'

interface MigratedRecords {
  requirements: { id: string; record: string; coveredBy?: string[] }[]
  scenarios: { record: string; id: string; story: string }[]
}

export const readMigrated = (root: string): MigratedRecords => {
  const file = join(root, MIGRATED)
  return existsSync(file)
    ? (JSON.parse(readFileSync(file, 'utf8')) as MigratedRecords)
    : { requirements: [], scenarios: [] }
}

/**
 * Номера записей, на которые можно ссылаться: действующие ADR и перенесённые записи, чья
 * строка указателя ведёт в существующую главу handbook.
 */
export const readRecordNumbers = (root: string): Set<string> => {
  const decisions = join(root, 'docs', 'decisions')
  const active = readdirSync(decisions).flatMap(
    name => /^(\d{4})-.*\.md$/.exec(name)?.[1] ?? [],
  )
  const index = readFileSync(join(decisions, 'README.md'), 'utf8')
  const moved = [
    ...index.matchAll(/^\|\s*\[(\d{4})\]\((\.\.\/handbook\/[\w-]+\.md)\)/gm),
  ]
    .filter(([, , chapter]) => existsSync(join(decisions, chapter!)))
    .map(([, number]) => number!)
  return new Set([...active, ...moved])
}

/** Требования принятых ADR и перенесённых записей: их тесты терять нельзя. */
export const readRequirements = (root: string): Requirement[] => {
  const decisions = join(root, 'docs', 'decisions')
  return [
    ...readdirSync(decisions)
      .filter(name => /^0\d{3}-.*\.md$/.test(name))
      .flatMap(name =>
        parseRequirements(readFileSync(join(decisions, name), 'utf8'), name),
      ),
    ...readMigrated(root).requirements.map(({ id, record, coveredBy }) => ({
      id,
      adr: record,
      tested: !coveredBy,
      ...(coveredBy && { coveredBy }),
    })),
  ]
}
