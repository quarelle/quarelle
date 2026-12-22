import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join, dirname, resolve, relative } from 'node:path'
import ts from 'typescript'

export function prepare(root) {
  const get = f => readFileSync(join(root, f), 'utf8').replaceAll('\r', '')
  const write = (f, s) => {
    mkdirSync(dirname(join(root, f)), { recursive: true })
    writeFileSync(join(root, f), s)
  }
  const json = f => JSON.parse(get(f))
  const scope = '@tessera-grid/'
  const program = ts.createProgram(
    ['uiKit', 'gridCore', 'plugins'].map(k => join(root, 'src/' + k + '.ts')),
    {
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      jsx: ts.JsxEmit.ReactJSX,
      types: [],
    },
  )
  const check = program.getTypeChecker()
  const api = check.getSymbolAtLocation(
    program.getSourceFile(join(root, 'src/uiKit.ts')),
  )
  const norm = p =>
    relative(root, p)
      .replaceAll('\\', '/')
      .replace(/\.tsx?$/, '')
  const owners = {}
  for (const sym of check.getExportsOfModule(api)) {
    if (sym.name.startsWith('use') || sym.name.endsWith('Provider')) continue
    const target = check.getAliasedSymbol(sym)
    if (!target.valueDeclaration) continue
    const file = norm(target.valueDeclaration.getSourceFile().fileName).replace(
      '/Calendar/index',
      '/Calendar/Calendar',
    )
    owners[file] ??=
      'ui-' + sym.name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()
  }
  if (Object.keys(owners).length !== 40)
    throw Error('Check UI exports ' + Object.keys(owners).length)
  const modules = new Map()
  for (const file of program.getSourceFiles()) {
    const key = norm(file.fileName)
    if (!key.startsWith('src/') || file.isDeclarationFile) continue
    const text = ts.transpileModule(file.text, {
      fileName: file.fileName,
      compilerOptions: {
        target: ts.ScriptTarget.ESNext,
        module: ts.ModuleKind.ESNext,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }).outputText
    modules.set(
      key,
      ts
        .preProcessFile(text, true, true)
        .importedFiles.map(x => x.fileName)
        .filter(x => x.startsWith('.') || x.startsWith('@daypicker'))
        .map(x =>
          x.startsWith('.') ? norm(resolve(dirname(file.fileName), x)) : x,
        ),
    )
  }
  const walk = (key, seen = new Set(), deps = new Set(), initial = false) => {
    if (key.startsWith('@daypicker')) return deps.add('plugins-runtime')
    if (!initial && owners[key]) return deps.add(owners[key])
    if (seen.has(key)) return deps
    seen.add(key)
    for (const path of modules.get(key) ?? [])
      walk(modules.has(path) ? path : path + '/index', seen, deps)
    return deps
  }
  const base = 'packages/core-runtime/src/'
  for (const file of ['internal', 'panels', 'support']) {
    const path = base + file + '.ts'
    const lines = get(path)
      .split('\n')
      .filter(line => {
        const x = line.match(/from '([^']+)'/)
        return !x || walk(norm(resolve(root, base, x[1]))).size === 0
      })
    write(path, lines.join('\n'))
  }
  write(
    base + 'index.ts',
    "import '../../../src/lib/ui/theme/theme.css'\nexport * from './internal'\n",
  )
  write(
    base + 'base.ts',
    get(base + 'base.ts') +
      "export { Tooltip } from '@base-ui/react/tooltip'\nexport { Button } from '@base-ui/react/button'\nexport { useRender } from '@base-ui/react/use-render'\n",
  )
  const template = json('packages/ui/package.json')
  const targets = {
    ui: 'src/uiKit',
    core: 'src/gridCore',
    plugins: 'src/plugins',
  }
  for (const [file, name] of Object.entries(owners)) {
    targets[name] = file
    write(
      'packages/' + name + '/src/index.ts',
      "export * from '../../../" + file + "'\n",
    )
  }
  for (const [name, file] of Object.entries(targets)) {
    const path = 'packages/' + name + '/package.json'
    const pkg = existsSync(join(root, path))
      ? json(path)
      : structuredClone(template)
    pkg.name = scope + name
    delete pkg.dependencies[scope + 'plugins-runtime']
    const deps = walk(file, new Set(), new Set(), true)
    for (const dep of deps)
      if (dep !== name) pkg.dependencies[scope + dep] = 'workspace:*'
    write(path, JSON.stringify(pkg, null, 2))
  }
  write('widgets.json', JSON.stringify(owners))
  const nx = json('nx.json')
  nx.namedInputs.packageBuild.push('{workspaceRoot}/widgets.json')
  write('nx.json', JSON.stringify(nx, null, 2))
  const script = 'tools/build/build-workspace.mjs'
  write(
    script,
    get(script)
      .replace(
        'const primitives =',
        "const widget=basename(project).startsWith('ui-') && !['core-runtime','plugins-runtime'].includes(basename(project))\nconst primitives =",
      )
      .replace('if (!core && !ui &&', 'if (!widget && !core && !ui &&')
      .replace(
        'if (ui || plugins || controls) {',
        `if (!sharedPackage && !controls){
for(const [file,name] of Object.entries(JSON.parse(readFileSync(join(root,'widgets.json'),'utf8')))){
 if(name===basename(project))continue
 const path=resolve(root,file)
 shared.set(path,'@tessera-grid/'+name)

}}
if (ui || plugins || widget || controls) {`,
      )
      .replace('(!ui &&', '(!widget && !ui &&')
      .replace(
        "return ui ? { id: '#qrl-theme'",
        "return ui || widget ? { id: '#qrl-theme'",
      ),
  )
}
