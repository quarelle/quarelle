import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { createDocgenProvider } from '@storybook/react/internal/docgen-worker'

function properties(component) {
  return Object.fromEntries(
    Object.entries(component?.argTypes ?? {}).map(([name, arg]) => [
      name,
      arg.type?.required,
    ]),
  )
}

async function extract(entries, tsconfig) {
  const docgen = createDocgenProvider({ tsconfig })(inputs =>
    Promise.allSettled(inputs.map(() => undefined)),
  )
  const results = await docgen(
    entries.map(entry => ({ entry, detail: 'full' })),
  )
  const result = new Map()
  for (const [index, entry] of entries.entries()) {
    const response = results[index]
    if (response.status === 'rejected') throw response.reason
    const component = response.value
    const props = properties(component)
    if (/\/UI\.|\/DataGrid\.Playground\./.test(entry.importPath))
      assert.ok(
        Object.keys(props).length,
        'No component props in ' + entry.importPath,
      )
    result.set(entry.importPath, {
      props,
      parts: Object.fromEntries(
        Object.entries(component?.subcomponents ?? {}).map(([name, part]) => [
          name,
          properties(part),
        ]),
      ),
    })
  }
  return result
}

export async function checkStoryProps(entries) {
  const expected = await extract(entries, resolve('tsconfig.json'))
  for (const app of ['grid', 'ui']) {
    const root = 'apps/storybook-' + app
    const files = entries.filter(entry =>
      entry.importPath.startsWith('./' + root + '/'),
    )
    assert.ok(files.length, root)
    const actual = await extract(
      files,
      app === 'grid' ? resolve(root, 'tsconfig.json') : undefined,
    )
    for (const [file, component] of actual)
      assert.deepEqual(
        component,
        expected.get(file),
        'Storybook props differ in ' + file,
      )
  }
  console.log(
    'Storybook props match the root project in',
    entries.length,
    'CSF files',
  )
}
