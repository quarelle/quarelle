import { createServer } from 'node:http'
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  existsSync,
} from 'node:fs'
import { resolve, join } from 'node:path'
import { execFile } from 'node:child_process'
import { promisify, stripVTControlCharacters } from 'node:util'
import assert from 'node:assert/strict'
import ts from 'typescript'
mkdirSync(resolve('tmp'), { recursive: true })
const cwd = mkdtempSync(resolve('tmp/registry-test-'))
console.log(cwd)
const save = (name, data) => {
  const path = join(cwd, name)
  mkdirSync(join(path, '..'), { recursive: true })
  writeFileSync(
    path,
    typeof data === 'string' ? data : JSON.stringify(data, null, 2),
  )
}
let version = 1
const items = {
  alpha: ['common'],
  beta: ['common'],
  common: [],
  left: [],
  right: [],
  fork: ['left', 'right'],
  twin: ['left', 'equal'],
  equal: [],
  theme: [],
}
const calls = []
const server = createServer((req, res) => {
  calls.push(req.url)
  const id = req.url.split('/').pop().split('.')[0]
  res.setHeader('content-type', 'application/json')
  if (id === 'neutral') {
    res.end(
      JSON.stringify({
        inlineColorsTemplate: '',
        cssVarsTemplate: '',
        inlineColors: { light: {}, dark: {} },
        cssVars: { light: {}, dark: {} },
        cssVarsV4: { light: {}, dark: {} },
      }),
    )
    return
  }
  if (!items[id]) {
    res.writeHead(404)
    res.end('{}')
    return
  }
  const dependencies = {
    left: ['date-fns@3.6.0'],
    right: ['date-fns@4.1.0'],
    equal: ['date-fns@3.6.0'],
  }[id]
  const files = [
    {
      type: 'registry:component',
      path: id + '.tsx',
      content: 'export const ' + id + ' = ' + version + '\n',
    },
  ]
  if (id === 'beta')
    files[0].content =
      "import { common } from './common'\nexport const beta: " +
      version +
      ' = common\n'
  if (id === 'alpha' && version === 1)
    files.push({
      type: 'registry:component',
      path: 'old.tsx',
      content: 'export const old = 1\n',
    })
  if (id === 'theme') {
    files[0].content =
      "import styles from './theme.module.css'\nexport const item = styles.item\n"
    files.push({
      type: 'registry:file',
      path: 'theme.module.css',
      target: 'src/components/theme.module.css',
      content: '.item { color: var(--qrl-test); }\n',
    })
  }
  res.end(
    JSON.stringify({
      name: id,
      type: 'registry:component',
      dependencies,
      registryDependencies: items[id].map(k => '@tessera-test/' + k),
      files,
    }),
  )
})
await new Promise(r => server.listen(0, '127.0.0.1', r))
const url = 'http://127.0.0.1:' + server.address().port
save('package.json', {
  name: 'consumer',
  private: true,
  dependencies: { react: '19.0.0', tailwindcss: '4.1.0' },
})
save('components.json', {
  ...JSON.parse(readFileSync('components.json', 'utf8')),
  aliases: {
    components: '@/components',
    ui: '@/components/ui',
    lib: '@/lib',
    utils: '@/lib/utils',
    hooks: '@/hooks',
  },
  registries: { '@tessera-test': url + '/r/{name}.json' },
})
save('tsconfig.json', {
  compilerOptions: { baseUrl: '.', paths: { '@/*': ['./src/*'] } },
})
save('src/styles/global.css', '@import "tailwindcss";\n')
async function run(...args) {
  calls.length = 0
  const result = await promisify(execFile)(
    process.execPath,
    [resolve('node_modules/shadcn/dist/index.js'), 'add', ...args],
    {
      cwd,
      timeout: 22000,
      env: {
        ...process.env,
        NO_COLOR: '1',
        REGISTRY_URL: url + '/r',
        npm_config_offline: 'true',
      },
    },
  ).catch(e => e)
  if ((result.code !== undefined && result.code !== 0) || result.killed)
    throw Error(result.stderr || result.message)
  const log = stripVTControlCharacters(result.stdout + result.stderr)
  console.log(args.join(' '), log)
  return log
}
const file = n => join(cwd, 'src/components', n)
const read = n => readFileSync(file(n), 'utf8')
function diagnostics() {
  const program = ts.createProgram([file('beta.tsx')], {
    skipLibCheck: true,
    noEmit: true,
    types: [],
    jsx: ts.JsxEmit.Preserve,
  })
  return program.getSemanticDiagnostics().map(d => d.code)
}
try {
  const a = '@tessera-test/alpha',
    b = '@tessera-test/beta'
  await run(a, b, '-y')
  assert.equal(calls.filter(x => x === '/r/common.json').length, 1)
  assert.deepEqual(diagnostics(), [])
  assert.match(await run(a, b, '-y'), /Skipped 4 files/i)
  save('src/components/alpha.tsx', 'export const alpha = 99\n')
  version = 2
  const diff = await run(a, '--diff')
  assert.match(diff, /alpha = 99/)
  assert.match(diff, /common = 2/)
  assert.match(read('alpha.tsx'), /99/)
  await run(a, '--overwrite', '-y')
  assert.match(read('alpha.tsx'), /alpha = 2/)
  assert.match(read('common.tsx'), /common = 2/)
  assert(existsSync(file('old.tsx')))
  assert.deepEqual(diagnostics(), [2322])
  await run(a, b, '--overwrite', '-y')
  assert.deepEqual(diagnostics(), [])
  await run('@tessera-test/theme', '-y')
  assert.match(read('theme.tsx'), /\.\/theme\.module\.css/)
  assert.match(read('theme.module.css'), /--qrl-test/)
  const same = await run('@tessera-test/twin', '--dry-run')
  assert.equal(same.split('date-fns@3.6.0').length, 2)
  const conflict = await run('@tessera-test/fork', '--dry-run')
  assert.match(conflict, /date-fns@3\.6\.0/)
  assert.match(conflict, /date-fns@4\.1\.0/)
  assert(!existsSync(file('left.tsx')))
  console.log('Registry checks passed')
} finally {
  server.close()
}
