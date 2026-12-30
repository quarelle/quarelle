import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, it } from 'vitest'
import {
  type Catalog,
  functionalCoverage,
} from '../../tools/testing/functionalCoverage'
import core from '../../tools/testing/functional/core.json'
import plugins from '../../tools/testing/functional/plugins.json'
import ui from '../../tools/testing/functional/ui.json'

const file = 'tests/integration/example.test.ts'
const catalog = (): Catalog => ({
  core: {
    sorting: {
      title: 'Sorting',
      exports: ['sort'],
      reviewed: true,
      scenarios: {
        stable: { expect: 'Stable order', tests: [{ file, id: 'A1' }] },
        empty: { expect: 'No rows', tests: [] },
      },
    },
  },
})
const sample = {
  key: 'key',
  file: 'integration:' + file,
  suite: 'timings-1-integration',
  name: 'A2: group > A1: stable',
  state: 'passed',
  attempts: 1,
}

it('catalog links resolve and missing executions do not prove coverage', () => {
  const result = functionalCoverage({ core, plugins, ui }, [])
  for (const s of result.scenarios) {
    expect(s.tests.length, s.id).toBeGreaterThan(0)
    expect(s.status).toBe('not-run')
    for (const test of s.tests)
      expect(existsSync(resolve(__dirname, '../..', test.file)), s.id).toBe(
        true,
      )
  }
})

it('rejects shared test ownership and duplicate participants', () => {
  const input = catalog()
  input.core.sorting.scenarios.empty.tests = [{ file, id: 'A1' }]
  expect(() => functionalCoverage(input, [])).toThrow('core.sorting.stable')
  input.core.sorting.scenarios.empty.tests = [{ file, title: 'A1: stable' }]
  expect(() => functionalCoverage(input, [])).toThrow('overlaps A1')
  input.core.sorting.scenarios.empty.tests = []
  input.core.rows = {
    ...input.core.sorting,
    exports: [],
    scenarios: { copy: { expect: 'Copy', tests: [{ file, id: 'A1' }] } },
  }
  expect(() => functionalCoverage(input, [])).toThrow('core.rows.copy')
  input.core.rows.scenarios.copy.tests = [{ file, id: 'A2' }]
  input.core.rows.scenarios.copy.with = ['core.sorting', 'core.sorting']
  expect(() => functionalCoverage(input, [])).toThrow('duplicate participant')
})

function expectRequiredVariants(id: string, file: string, names: string[]) {
  const variants = names.map(name => ({
    ...sample,
    key: name,
    file: 'browser (chromium):' + file,
    suite: 'timings-1-browser',
    name,
  }))
  const input: Catalog = { core, plugins, ui }
  const [area, group, key] = id.split('.') as [string, string, string]
  const scenario = input[area]![group]!.scenarios[key]!
  // The full catalog is validated separately. Exercise just this variant set.
  const isolated = catalog()
  isolated.core.sorting.scenarios = {
    variants: { expect: scenario.expect, tests: scenario.tests },
  }
  const status = (rows: typeof variants) =>
    functionalCoverage(isolated, rows).scenarios[0]!.status
  expect(status(variants)).toBe('passed')
  for (const variant of variants) {
    const rest = variants.filter(row => row !== variant)
    expect(status(rest)).toBe('incomplete')
    expect(status([...rest, { ...variant, state: 'failed' }])).toBe('failed')
  }
}

it('requires every field, adapter and range variant', () => {
  const grid = 'apps/storybook-grid/stories/__tests__/visual/'
  const kit = 'apps/storybook-ui/stories/__tests__/visual/'
  expectRequiredVariants(
    'core.adapters.filter-operator',
    grid + 'grid-select.test.tsx',
    [false, true].map(
      header =>
        'Select keeps the operator menu inside its parent, header menu = ' +
        header,
    ),
  )
  expectRequiredVariants(
    'core.adapters.independent-dates',
    grid + 'date-roles.test.tsx',
    ['Calendar', 'TimeField'].map(
      field => 'DCR2: independent ' + field + ' override',
    ),
  )
  expectRequiredVariants(
    'ui.date-range.reset-late',
    kit + 'range-edit.test.tsx',
    ['date', 'date and time'].map(
      name => 'RFE2: reset and late month response ' + name,
    ),
  )
  expectRequiredVariants(
    'ui.panels.field-escape',
    kit + 'text-form-edit.test.tsx',
    ['TextField', 'TextArea', 'PhoneField'].map(
      field => 'TFE2: ' + field + ' handles Escape before Popover',
    ),
  )
})

it('requires results for all three Alert widths in the real catalog', () => {
  expectRequiredVariants(
    'ui.alert.actions',
    'apps/storybook-ui/stories/__tests__/visual/alert.test.tsx',
    [280, 360, 480].map(
      width =>
        `Alert > ARF1: long translations keep the action and dismiss visible at ${width} px`,
    ),
  )
})

it('requires both keyboard navigation modes for row actions', () => {
  expectRequiredVariants(
    'plugins.row-actions.keyboard',
    'apps/storybook-grid/stories/__tests__/visual/row-reveal.test.tsx',
    ['вкл', 'выкл'].map(
      mode =>
        `Row actions > PS6: клавиатура до кнопок строки работает как прежде: Tab и режим действия доходят до кнопки любой строки, её значок появляется с фокусом; с keyboardNavigation и без (keyboardNavigation ${mode})`,
    ),
  )
})

it('counts a scenario once and separates mapping from results', () => {
  const input = catalog()
  const report = functionalCoverage(input, [
    sample,
    { ...sample, key: 'second', attempts: 2 },
    { ...sample, suite: 'timings-1-dark', state: 'failed' },
  ])
  expect(report.areas[0]).toMatchObject({
    scenarios: 2,
    passed: 1,
    missing: 1,
    featureMetrics: { mapped: { count: 0 }, executed: { count: 0 } },
    scenarioMetrics: {
      mapped: { count: 1, ratio: 0.5 },
      executed: { count: 1, ratio: 0.5 },
      passed: { count: 1, ratio: 0.5 },
      flaky: { count: 1, ratio: 0.5 },
    },
  })
  expect(report.scenarios[0]!.tests[0]!.recovered).toBe(true)
  input.core.sorting.reviewed = false
  expect(functionalCoverage(input, []).areas[0]).toMatchObject({
    inventoryComplete: false,
    scenarioMetrics: {
      mapped: { count: 1, ratio: 0.5 },
      executed: { count: 0 },
      passed: { count: 0 },
    },
  })
})

it('requires every named variant and rejects ambiguous bindings', () => {
  const input = catalog()
  const second = { ...sample, name: 'A1: variant' }
  const status = (state: string) =>
    functionalCoverage(input, [sample, { ...second, state }]).scenarios[0]!
      .status
  expect(status('passed')).toBe('ambiguous')
  input.core.sorting.scenarios.stable.tests = [
    { file, title: 'A1: stable' },
    { file, title: 'A1: variant' },
  ]
  expect(status('skipped')).toBe('incomplete')
  expect(status('failed')).toBe('failed')
  expect(status('passed')).toBe('passed')
})

it('matches only the right file, baseline project and leaf ID', () => {
  const result = functionalCoverage(catalog(), [
    { ...sample, name: 'A1: parent > A10: child' },
    { ...sample, file: 'integration:tests/integration/other.test.ts' },
    { ...sample, file: 'unit:' + file, suite: 'timings-1-unit' },
    { ...sample, suite: 'react18' },
  ])
  expect(result.scenarios[0]!.status).toBe('not-run')
})

it('keeps a browser binding after moving a scenario to its owner', () => {
  const moved = catalog()
  const path = 'libs/ui/calendar/test/range.browser.test.tsx'
  moved.core.sorting.scenarios.stable.tests[0].file = path
  const result = (project: string, layer: string) =>
    functionalCoverage(moved, [
      { ...sample, file: project + ':' + path, suite: 'timings-1-' + layer },
    ]).scenarios[0]!.status
  expect(result('browser (chromium)', 'browser')).toBe('passed')
  expect(result('unit', 'unit')).toBe('not-run')
})

it('matches browser and consumer reports without requiring the full release suite', () => {
  const result = functionalCoverage({ core, plugins, ui }, [
    {
      ...sample,
      suite: 'playwright-local',
      file: 'consumer.spec.ts',
      name: 'E01 installed SSR grid hydrates in place and sorts before loading other views',
    },
    {
      ...sample,
      suite: 'timings-1-browser',
      file: 'browser (chromium):apps/storybook-grid/stories/__tests__/visual/environment.test.tsx',
      name: 'EV5: suite > WS4: hydration',
    },
  ])
  const find = (id: string) => result.scenarios.find(s => s.id === id)?.status
  expect(find('core.delivery.installed')).toBe('not-run')
  expect(result.delivery).toContainEqual(
    expect.objectContaining({
      id: 'E01',
      local: 'passed',
      installed: 'not-run',
    }),
  )
  expect(find('core.delivery.hydrate')).toBe('passed')
  expect(find('core.delivery.interact')).toBe('not-run')
})

it('reports each downloaded format separately from worker parity', () => {
  const report = {
    ...sample,
    suite: 'playwright-installed',
    file: 'export.spec.ts',
  }
  const result = functionalCoverage({ core, plugins, ui }, [
    { ...report, key: 'csv', name: 'E09 CSV downloads' },
    { ...report, key: 'xlsx', name: 'E10 XLSX downloads', state: 'failed' },
  ])
  const status = (id: string) =>
    result.scenarios.find(s => s.id === 'plugins.export.' + id)?.status
  expect(status('csv-download')).toBe('passed')
  expect(status('xlsx-download')).toBe('failed')
  expect(status('worker-parity')).toBe('not-run')
})

it('keeps installed results independent of local attempts for all E2E IDs', () => {
  const catalog = { core, plugins, ui }
  const id = 'E22'
  const flow = { ...sample, file: 'flows.spec.ts', name: id + ' invitation' }
  const result = functionalCoverage(catalog, [
    { ...flow, key: 'local', suite: 'playwright-local' },
    { ...flow, key: 'npm', suite: 'playwright-installed', state: 'failed' },
  ])
  expect(result.delivery.map(row => row.id).sort()).toEqual(
    Array.from({ length: 24 }, (_, i) => 'E' + String(i + 1).padStart(2, '0')),
  )
  expect(result.delivery.find(row => row.id === id)).toMatchObject({
    local: 'passed',
    installed: 'failed',
    records: { local: ['local'], installed: ['npm'] },
  })
  expect(
    result.scenarios.find(s => s.id === 'ui.form.submit-once')?.status,
  ).toBe('failed')
})

it('rejects broken cross-feature references', () => {
  const input = catalog()
  input.core.sorting.scenarios.stable.with = ['plugins.unknown']
  expect(() => functionalCoverage(input, [])).toThrow('plugins.unknown')
})

it('separates attempted failures from interrupted and skipped tests', () => {
  for (const state of [
    'failed',
    'timedOut',
    'skipped',
    'todo',
    'missing',
    'interrupted',
  ]) {
    const report = functionalCoverage(catalog(), [{ ...sample, state }])
    const metrics = report.areas[0]!.scenarioMetrics
    expect(metrics.mapped.count).toBe(1)
    expect(metrics.executed.count).toBe(
      ['failed', 'timedOut'].includes(state) ? 1 : 0,
    )
    expect(metrics.passed.count).toBe(0)
    expect(metrics.flaky.count).toBe(0)
  }
})
