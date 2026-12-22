import type { Plugin } from 'vite'

// ADR 0411. Keep the CSS dependency on the module that owns the classes.
// Package imports resolve to CSS in browsers and an empty module in Node.
export function componentStyles(): Plugin {
  return {
    name: 'quarelle-component-styles',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const styles = new Map<string, string>()
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== 'chunk') continue
        const files = chunk.viteMetadata?.importedCss
        if (!files) continue
        for (const file of files) {
          const css = bundle[file]
          if (css?.type !== 'asset') this.error('Missing stylesheet ' + file)
          // Already scoped by Vite. Do not run CSS Modules a second time.
          const name = file.replace(/\.module\.css$/, '.scoped.css')
          styles.set(name, css.source.toString())
          const id = '#qrl-css/' + name
          chunk.code += "\nimport '" + id + "';\n"
        }
      }
      for (const file of Object.keys(bundle)) {
        if (file.endsWith('.module.css')) delete bundle[file]
      }
      for (const [fileName, source] of styles) {
        if (!bundle[fileName])
          this.emitFile({ type: 'asset', fileName, source })
      }
      this.emitFile({
        type: 'asset',
        fileName: 'no-style.js',
        source: '// CSS is browser-only.\n',
      })
    },
  }
}
