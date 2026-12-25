import { join } from 'node:path'
import { test as base, expect, type Page } from '@playwright/test'
import { coverageSession } from '../../../tools/testing/playwrightCoverage'

const sessions = new WeakMap<Page, ReturnType<typeof coverageSession>>()

// Flush while Chromium can still read the old document's scripts.
export async function navigate(page: Page, destination?: string) {
  const session = sessions.get(page)
  if (!session) throw Error('Navigation outside the grid E2E fixture')
  await session.beforeNavigation(destination === undefined ? 'reload' : 'goto')
  return destination === undefined ? page.reload() : page.goto(destination)
}

type ExpectedFailure = (method: string, path: string, status: number) => void

export const test = base.extend<{ expectFailure: ExpectedFailure }>({
  page: async ({ page }, runTest, info) => {
    const session = coverageSession(
      join(info.project.outputDir, 'v8'),
      info,
      page.coverage,
      () => page.url(),
    )
    sessions.set(page, session)
    const loaded = () => session.documentLoaded()
    page.on('domcontentloaded', loaded)
    const finish = async () => {
      try {
        await session.finish()
      } catch (error) {
        if (info.status === 'passed') throw error
        info.annotations.push({
          type: 'coverage-error',
          description: String(error),
        })
      }
    }
    try {
      await runTest(page)
    } finally {
      sessions.delete(page)
      page.off('domcontentloaded', loaded)
      await finish()
    }
  },
  expectFailure: [
    async ({ page }, runTest) => {
      const errors: string[] = []
      const expected: string[] = []
      const consoleFailures: string[] = []
      page.on('pageerror', error => errors.push(error.message))
      page.on('requestfailed', request => {
        errors.push(request.url() + ' ' + request.failure()?.errorText)
      })
      page.on('response', response => {
        if (response.status() < 400) return
        const url = new URL(response.url())
        const key = [
          response.request().method(),
          url.pathname + url.search,
          response.status(),
        ].join(' ')
        const index = expected.indexOf(key)
        if (index < 0) errors.push(key)
        else expected.splice(index, 1)
      })
      page.on('console', message => {
        if (message.type() !== 'error') return
        const status =
          /^Failed to load resource: the server responded with a status of (\d+)/.exec(
            message.text(),
          )
        if (status && message.location().url) {
          const url = new URL(message.location().url)
          const key = url.pathname + url.search + ' ' + status[1]
          const index = consoleFailures.indexOf(key)
          if (index >= 0) {
            consoleFailures.splice(index, 1)
            return
          }
        }
        errors.push(message.text())
      })
      await runTest((method, path, status) => {
        expected.push([method, path, status].join(' '))
        consoleFailures.push(path + ' ' + status)
      })
      expect({ errors, missing: expected }).toEqual({ errors: [], missing: [] })
    },
    { auto: true },
  ],
})
