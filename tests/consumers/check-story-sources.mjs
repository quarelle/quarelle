import assert from 'node:assert/strict'
import { globSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { experimental_storyDocsProvider as reactDocs } from '@storybook/react/preset'
import { loadCsf } from 'storybook/internal/csf-tools'
import ts from 'typescript'
import { consumerSource } from '../../tools/docs/consumerSource.ts'
import { storyRoots } from '../../tools/docs/storyPaths.ts'

// A generic, type-correct example must not mask a lost variant or factory.
const variants = new Map([
  ['tessera-ui-button--button-pending', /<Button\s+pending\b/],
  ['tessera-ui-selecttrigger--select-trigger-ghost', /variant=['"]ghost['"]/],
  [
    'tessera-ui-selecttrigger--select-trigger-waiting',
    /<SelectTrigger\s+pending\b/,
  ],
  [
    'tessera-datagrid-columns-sorting--column-sorting-playground',
    /columnSorting\(\)/,
  ],
  [
    'tessera-datagrid-columns-header-groups--short-group-label',
    /["']Product details["']/,
  ],
  [
    'tessera-datagrid-columns-header-groups--long-group-label',
    /Product details — specifications/,
  ],
  [
    'tessera-datagrid-data-loading-server-row-model--server-row-model-playground',
    /serverRowModel\(\{/,
  ],
])

// Read CSF without executing render, loaders, or play. Use the same React
// provider as the development servers, including failed upstream extractions.
export async function writeStoryExamples(app) {
  const files = new Map()
  const pending = new Map(variants)
  const counts = {}
  for (const root of storyRoots) {
    const grid = root.includes('storybook-grid')
    const provider = consumerSource(
      await reactDocs(
        {
          extract: inputs => Promise.allSettled(inputs.map(() => undefined)),
        },
        {
          configDir: resolve(root, '../.storybook'),
          presets: { apply: async (_, defaults) => defaults },
        },
      ),
    )
    const seen = new Set()
    for (const file of globSync('**/*.stories.{ts,tsx}', { cwd: root })) {
      if (
        /\.(dev|vr)\.stories\./.test(file) ||
        (grid && /(^|[\\/])UI\./.test(file))
      )
        continue
      const path = root + '/' + file.replaceAll('\\', '/')
      const csf = loadCsf(readFileSync(path, 'utf8'), {
        fileName: path,
        makeTitle: title => title,
      }).parse()
      const entry = {
        type: 'story',
        title: csf.meta.title,
        importPath: './' + path,
        id: csf.stories[0].id,
      }
      const [result] = await provider.extract([{ entry }])
      if (result.status === 'rejected') throw result.reason
      const docs = result.value
      assert.ok(docs, path)
      assert.ok(!docs.import, path)
      for (const { id } of csf.stories) {
        assert.ok(!seen.has(id), id)
        seen.add(id)
        const story = docs.stories[id]
        assert.ok(story?.description?.includes(path + '#L'), id)
        assert.ok(story.description.includes('Storybook configuration'), id)
        const code = story.snippet
        assert.ok(code && !story.error && !story.warning, id)
        if (pending.has(id)) {
          assert.match(code, pending.get(id), id)
          pending.delete(id)
        }
        if (files.has(code)) continue
        const imports = ts
          .preProcessFile(code)
          .importedFiles.map(i => i.fileName)
        assert.ok(
          imports.includes(grid ? '@quarelle/core' : '@quarelle/ui'),
          id,
        )
        for (const name of imports)
          assert.match(
            name,
            /^(?:@quarelle\/(?:core|plugins|ui)|react|lucide-react|@tanstack\/react-table)$/,
            id + ' imports ' + name,
          )
        const filename = 'mcp-' + files.size + '.tsx'
        writeFileSync(join(app, filename), code)
        files.set(code, filename)
      }
    }
    assert.ok(seen.size, root)
    counts[root] = seen.size
  }
  assert.deepEqual([...pending.keys()], [])
  console.log(
    'Storybook MCP stories',
    counts,
    'distinct TSX modules',
    files.size,
  )
  return [...files.values()]
}
