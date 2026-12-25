import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const seen = new Set()
const stories = new Map()
const guides = []
const chromatic = process.argv[2] === '--chromatic'
const apps = chromatic ? [process.argv[3]] : ['grid', 'ui']
for (const app of apps) {
  assert.ok(app === 'grid' || app === 'ui', 'Expected grid or ui')
  const root = 'apps/storybook-' + app
  const { entries } = JSON.parse(
    readFileSync(
      root + (chromatic ? '/storybook-static' : '/dist') + '/index.json',
      'utf8',
    ),
  )
  const files = new Set()
  for (const [id, entry] of Object.entries(entries)) {
    assert.ok(!seen.has(id), 'Duplicate story ID ' + id)
    seen.add(id)
    assert.ok(!entry.importPath.includes('IncreasedContrast'), id)
    assert.ok(
      entry.importPath.startsWith('./' + root + '/stories/'),
      entry.importPath,
    )
    assert.ok(!entry.importPath.includes('.dev.stories.'), id)
    if (
      entry.importPath.includes('.vr.stories.') ||
      (app === 'grid' && entry.importPath.includes('/UI.'))
    ) {
      assert.ok(
        chromatic && !entry.tags.includes('dev'),
        id + ' is visible in the sidebar',
      )
      files.add(entry.importPath)
      continue
    }
    const allowed =
      app === 'ui'
        ? /^Quarelle\/UI Kit\//
        : /^Quarelle\/(DataGrid|Customization)\//
    assert.match(entry.title, allowed, id)
    if (
      app === 'ui' &&
      entry.type === 'docs' &&
      entry.importPath.endsWith('.mdx')
    )
      guides.push(entry)
    if (entry.type === 'story' && !stories.has(entry.importPath))
      stories.set(entry.importPath, entry)
    files.add(entry.importPath)
  }
  assert.ok(files.size, 'Empty ' + app + ' Storybook')
  for (const file of readdirSync(root + '/stories', { recursive: true })) {
    const path = file.replaceAll('\\', '/')
    if (!/\.stories\.tsx?$/.test(path) || path.includes('.dev.stories.'))
      continue
    if (
      !chromatic &&
      (path.includes('.vr.stories.') ||
        (app === 'grid' && path.startsWith('UI.')))
    )
      continue
    assert.ok(
      files.has('./' + root + '/stories/' + path),
      'Missing public stories in ' + path,
    )
  }
  console.log(app, Object.keys(entries).length, 'entries')
}
if (!chromatic) {
  const { checkStorybookMdx } = await import('./check-storybook-mdx.mjs')
  await checkStorybookMdx(guides)
  const { checkStoryProps } = await import('./check-story-props.mjs')
  await checkStoryProps([...stories.values()])
}
