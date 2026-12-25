import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import type {
  FullConfig,
  FullResult,
  Reporter,
  Suite,
} from '@playwright/test/reporter'
import {
  readAttempt,
  selectAttempts,
} from '../../tools/testing/playwrightCoverage'

export default class CoverageReporter implements Reporter {
  private suite!: Suite
  private root!: string
  private rootDir!: string

  onBegin(config: FullConfig, suite: Suite) {
    this.suite = suite
    this.rootDir = config.rootDir
    this.root = join(config.projects[0].outputDir, 'v8')
  }

  async onEnd(result: FullResult) {
    try {
      const tests = this.suite.allTests().map(test => {
        const testId = test.id
        const repeatEachIndex = test.repeatEachIndex
        const attempts = selectAttempts(
          test.results.map(({ status, retry }) => {
            const info = { testId, repeatEachIndex, retry }
            return { retry, status, ...readAttempt(this.root, info) }
          }),
        )
        const file = relative(this.rootDir, test.location.file).replaceAll(
          '\\',
          '/',
        )
        return { testId, file, title: test.title, repeatEachIndex, attempts }
      })
      if (tests.every(t => !t.attempts.length)) return
      const complete = tests.every(t => t.attempts.some(a => a.selected))
      mkdirSync(this.root, { recursive: true })
      writeFileSync(
        join(this.root, 'index.json'),
        JSON.stringify({
          version: 2,
          mode: process.env.QUARELLE_E2E_MODE || 'local',
          status: result.status,
          complete,
          tests,
        }),
      )
      if (result.status !== 'passed') return
      if (complete) {
        const directory = resolve(this.root, '../..')
        execFileSync(
          process.execPath,
          [
            resolve(directory, '../../../tools/testing/convert-e2e.mjs'),
            directory,
          ],
          { stdio: 'inherit' },
        )
        return
      }
      console.error('Incomplete E2E V8 coverage. Inspect', this.root)
    } catch (error) {
      console.error('Cannot prepare E2E coverage', error)
      if (result.status !== 'passed') return
    }
    return { status: 'failed' as const }
  }
}
