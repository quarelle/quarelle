// ADR 0422. Production edges only. The catalog requires core as a peer.
export const packageEdges = {
  'core-runtime': [],
  'plugins-runtime': ['core-runtime'],
  core: ['core-runtime'],
  plugins: ['core', 'core-runtime', 'plugins-runtime'],
  ui: ['core-runtime', 'plugins-runtime'],
} as const
export const packageNames = Object.keys(
  packageEdges,
) as (keyof typeof packageEdges)[]

type PackageName = keyof typeof packageEdges

export function deliveryTags(name: PackageName) {
  return [
    'delivery:' + name,
    name.endsWith('-runtime') ? 'visibility:internal' : 'visibility:public',
  ]
}

// ESLint handles static imports and reexports. check:workspace also resolves
// relative paths, dynamic imports, manifests and the Nx graph.
export function forbiddenImports(name: PackageName) {
  const allowed = packageEdges[name].join('|')
  const except = allowed ? `(?!(?:${allowed})(?:/|$))` : ''
  return `^(?:@quarelle/${except}|(?:\\.\\./)+(?:packages/)?(?:${packageNames.join('|')})(?:/|$))`
}
