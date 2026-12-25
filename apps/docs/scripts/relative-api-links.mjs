import { posix } from 'node:path'

// TypeDoc emits /api/ links. Relative links keep the reader in the current language.
export function relativeApiLinks({ fileURL }) {
  const source = fileURL?.pathname.split(/\/content\/docs\/(?:ru\/)?api\//)[1]
  if (!source) return
  const page =
    '/api/' +
    source
      .toLowerCase()
      .replace(/\.md$/, '')
      .replace(/\/index$/, '')
  return {
    name: 'relative-api-links',
    element: {
      filter: ['a'],
      visit(node, ctx) {
        const href = node.properties?.href
        if (typeof href !== 'string' || !/^\/(?:ru\/)?api\//.test(href)) return
        const { pathname, search, hash } = new URL(
          href,
          'https://quarelle.github.io',
        )
        // TypeDoc collapses the leading dashes in CSS variables to one.
        // The rendered heading slug omits both.
        const anchor = hash.replace(/^#-qrl-/, '#qrl-')
        ctx.setProperty(
          node,
          'href',
          (posix.relative(page, pathname.replace(/^\/ru\//, '/')) || '.') +
            '/' +
            search +
            anchor,
        )
      },
    },
  }
}
