import { globSync, readFileSync } from 'node:fs'
import { matchesGlob } from 'node:path'
import {
  ENGINE_EXCLUSIONS,
  MOBILE_SUITE,
  TOUCH_SUITE,
} from '../../examples/storybook/shared/__tests__/engines.ts'
import { REACT18_EXCLUSIONS } from '../../examples/storybook/shared/__tests__/react18.ts'
import { pausedContrastSuites } from './pausedContrast.ts'
import { executed, scope } from './testComposition.ts'

// Enumerate by source convention, independently of the current Vitest includes.
function sources() {
  return globSync(
    '{apps,tools,tests,libs}/**/*.{stories,test,spec}.{ts,tsx,mjs}',
    {
      withFileTypes: true,
      exclude: [
        '**/node_modules/**',
        '**/dist/**',
        '**/storybook-static/**',
        '**/generated/**',
      ],
    },
  )
    .filter(entry => entry.isFile())
    .map(entry =>
      (entry.parentPath + '/' + entry.name)
        .replaceAll('\\', '/')
        .replace(/^\.\//, ''),
    )
    .filter(
      file =>
        !file.includes('/__tests__/performance/') &&
        !file.endsWith('.selftest.test.ts') &&
        !pausedContrastSuites.some(pattern => matchesGlob(file, pattern)),
    )
}

function storyOwner(path) {
  return /^apps\/(storybook-(?:ui|grid))\/stories\/.+\.stories\.tsx?$/.exec(
    path,
  )?.[1]
}

function baseProject(path) {
  if (path === TOUCH_SUITE) return 'touch (chromium)'
  if (path.includes('/stories/') || /\.browser\.test\.tsx?$/.test(path))
    return 'browser (chromium)'
  if (path.startsWith('tests/integration/')) return 'integration'
  if (path.startsWith('tests/architecture/')) return 'architecture'
  if (path.includes('/unit/') || /^libs\/.+\/test\//.test(path)) return 'unit'
}

export function missingSources(files, candidates = sources()) {
  const seen = new Map()
  const missing = []
  for (const entry of files) {
    const [path, project] = entry.split(' @ ')
    if (!seen.has(path)) seen.set(path, new Set())
    if (seen.get(path).has(project)) missing.push(entry)
    seen.get(path).add(project)
  }
  for (const path of candidates) {
    if (
      path === MOBILE_SUITE ||
      path.startsWith('apps/docs/') ||
      path.startsWith('apps/grid-e2e/') ||
      path.startsWith('tools/react18/')
    )
      continue
    const actual = seen.get(path)
    if (!actual) missing.push(path)
    else if (path.includes('.stories.')) {
      const owner = storyOwner(path)
      const expected = owner
        ? ['light', 'dark'].map(theme => owner + '-' + theme + ' (chromium)')
        : []
      for (const project of expected)
        if (!actual.has(project)) missing.push(path + ' @ ' + project)
      for (const project of actual)
        if (!expected.includes(project)) missing.push(path + ' @ ' + project)
    } else {
      const expected = baseProject(path)
      if (!expected || !actual.has(expected))
        missing.push(path + ' @ ' + (expected ?? 'unknown owner'))
      // The browser pool ignores environment directives intended for Node.
      if (
        expected?.endsWith('(chromium)') &&
        (/\.dom\.(?:browser\.)?test\.tsx?$/.test(path) ||
          /@(?:vitest|jest)-environment\s+\S+/.test(readFileSync(path, 'utf8')))
      )
        missing.push(path + ' @ conflicting environment')
      for (const project of actual)
        if (project !== expected) missing.push(path + ' @ ' + project)
    }
  }
  return missing
}

// A file can be missing from BOTH the runner's plan and its results.
export function missingModules(
  cases,
  { compatibility, docs, blocked = [] },
  candidates = sources(),
) {
  const files = Map.groupBy(cases, row => scope(row.suite) + '/' + row.file)
  const missing = []
  function requireModule(suite, project, path) {
    const key = project + ':' + path
    const rows = files.get(suite + '/' + key)
    if (!rows) missing.push(key)
    else if (/\.browser\.test\.tsx?$/.test(path) && !rows.some(executed))
      blocked.push(key)
  }
  for (const path of candidates) {
    if (docs && path.startsWith('apps/docs/tests/'))
      requireModule('docs', 'apps/docs', path)
    const browser = /\.browser\.test\.tsx?$/.test(path)
    if (docs && path !== MOBILE_SUITE && !path.includes('.stories.')) {
      const project = baseProject(path)
      if (project) {
        const stage = project.endsWith(' (chromium)') ? 'browser' : project
        requireModule('timings-' + stage, project, path)
      }
    }
    if (
      !compatibility ||
      path.includes('.stories.') ||
      (!browser && !path.includes('/stories/__tests__/'))
    )
      continue
    if (path === MOBILE_SUITE || path === TOUCH_SUITE) {
      for (const device of ['iphone', 'pixel'])
        requireModule('mobile', device, path)
      continue
    }
    if (!REACT18_EXCLUSIONS.some(e => e.file === path))
      requireModule('react18', 'react18 (chromium)', path)
    if (
      (browser || path.includes('/__tests__/visual/')) &&
      !ENGINE_EXCLUSIONS.some(e => e.file === path)
    )
      for (const engine of ['firefox', 'webkit'])
        requireModule('engines-' + engine, 'engines (' + engine + ')', path)
  }
  return missing
}

// Only these diagnostic exports have been reviewed for exclusion in both themes.
const diagnosticStories = new Map([
  [
    'apps/storybook-ui/stories/Motion.dev.stories.tsx',
    ['tessera-common-motion--tag-group-comparison'],
  ],
  [
    'apps/storybook-grid/stories/TextPreview.dev.stories.tsx',
    [
      'tessera-common-text-preview--text-preview-prototype',
      'tessera-common-text-preview--text-preview-server-prototype',
    ],
  ],
])

// Use CSF IDs, independent of display names and the Vitest collection plan.
// The standalone compatibility report runs without Storybook installed.
export async function checkStories(modules, issues, blocked) {
  const { loadCsf } = await import('storybook/internal/csf-tools')
  const { combineTags } = await import('storybook/internal/csf/csf-utils')
  const excluded = []
  for (const fileName of sources()) {
    const owner = storyOwner(fileName)
    if (!owner) continue
    const csf = loadCsf(readFileSync(fileName, 'utf8'), {
      fileName,
      makeTitle: title => title,
    }).parse()
    const ids = csf.stories.map(story => story.id).sort()
    const approved = diagnosticStories.get(fileName)
    const diagnostic =
      approved &&
      ids.join('\n') === approved.join('\n') &&
      csf.meta.tags?.includes('!test') &&
      csf.stories.every(
        story =>
          !combineTags(
            'test',
            ...csf.meta.tags,
            ...(story.tags ?? []),
          ).includes('test'),
      )
    for (const theme of ['light', 'dark']) {
      const key =
        'timings-' +
        theme +
        '/' +
        owner +
        '-' +
        theme +
        ' (chromium):' +
        fileName
      const rows = modules.get(key)
      if (diagnostic && rows?.length === 0) {
        excluded.push(key)
        continue
      }
      if (
        !rows ||
        diagnostic ||
        JSON.stringify(rows.map(row => row.storyId).sort()) !==
          JSON.stringify(ids)
      )
        issues.push('Story exports mismatch: ' + key)
      else
        for (const row of rows)
          if (!executed(row))
            blocked.push('Unexecuted story: ' + key + ' ' + row.storyId)
    }
  }
  return excluded
}
