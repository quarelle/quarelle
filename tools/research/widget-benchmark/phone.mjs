// Modify only the isolated Nx workspace. No changes to the production API.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export function prepare(root, mode) {
  const get = f => readFileSync(join(root, f), 'utf8').replaceAll('\r', '')
  const write = (f, s) => writeFileSync(join(root, f), s)
  const patch = (f, a, b) => {
    const text = get(f)
    if (!text.includes(a)) throw Error('Missing benchmark anchor ' + a)
    write(f, text.replace(a, b))
  }
  const phone = mode !== 'flags'
  const flags = mode !== 'phone'
  const dir = 'src/lib/ui/Field/'
  if (phone)
    patch(
      'src/uiKit.ts',
      "export { PhoneField, type PhoneFieldProps } from './lib/ui/Field/PhoneField'",
      '',
    )
  if (flags) {
    // The optional entry registers a loader before rendering. Keep the globe fallback.
    write(
      dir + 'optionalFlags.ts',
      `type Loader = (iso?: string) => (()=>Promise<string>) | undefined
let loader:Loader|undefined
export function setFlagLoader(next:Loader){loader=next}
export function countryFlagLoader(iso?:string){return loader?.(iso)}
`,
    )
    patch(
      dir + 'PhoneCountry.tsx',
      "from './countryFlagLoader'",
      "from './optionalFlags'",
    )
  }
  for (const name of [
    ...(phone ? ['phone'] : []),
    ...(flags ? ['flags'] : []),
  ]) {
    const folder = 'packages/' + name + '/'
    mkdirSync(join(root, folder, 'src'), { recursive: true })
    const pkg = JSON.parse(get('packages/ui/package.json'))
    pkg.name = '@tessera-grid/' + name
    if (name === 'flags')
      delete pkg.dependencies['@tessera-grid/plugins-runtime']
    if (name === 'flags') {
      delete pkg.peerDependencies
      delete pkg.imports
      pkg.dependencies = {}
    }
    write(folder + 'package.json', JSON.stringify(pkg, null, 2))
    const module = name === 'phone' ? 'PhoneField' : 'countryFlagLoader'
    write(
      folder + 'src/index.ts',
      "export * from '../../../" +
        dir +
        module +
        "'\n" +
        (name === 'phone' && flags
          ? "export {setFlagLoader} from '../../../" + dir + "optionalFlags'\n"
          : ''),
    )
  }
  if (!phone)
    write(
      'src/uiKit.ts',
      get('src/uiKit.ts') +
        "\nexport {setFlagLoader} from './lib/ui/Field/optionalFlags'\n",
    )
  const f = 'tools/build/build-workspace.mjs'
  patch(
    f,
    "const ui = project === join(root, 'packages/ui')",
    "const flags=basename(project)==='flags'\nconst ui = ['ui','phone','flags'].includes(basename(project))",
  )
  patch(f, 'componentStyles(', '!flags && componentStyles(')
}
