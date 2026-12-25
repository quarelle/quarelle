import { globSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { resolveGuide } from '../../docs/mdxGuides'
import { installMdxGuides } from '../../docs/storybookMdx'

const pages = globSync('apps/storybook-ui/stories/**/*.mdx').map(path =>
  path.replaceAll('\\', '/'),
)

describe('Storybook MCP documentation', () => {
  it('rejects incompatible hooks before changing either query', () => {
    const loaded = async () => undefined
    const one = { loaded }
    for (const all of [
      undefined,
      {},
      { loaded: true },
      Object.freeze({ loaded }),
    ]) {
      expect(() =>
        installMdxGuides({
          queries: {
            mdxForComponent: one,
            mdxForAllComponents: all,
          },
        }),
      ).toThrow('queries.mdxForAllComponents.loaded')
      expect(one.loaded).toBe(loaded)
    }
    expect(() => installMdxGuides({ queries: {} })).toThrow(
      'queries.mdxForComponent.loaded',
    )
    expect(() => installMdxGuides(undefined)).toThrow('addon-docs/mdx')
  })

  it('installs once, preserves the receiver and leaves the original payload intact', async () => {
    const path = 'apps/storybook-ui/stories/UI.Button.mdx'
    const doc = { path, content: '<DocsText />', id: 'button' }
    const page = { docs: { button: doc }, name: 'Button' }
    const queries = {
      mdxForComponent: {
        page,
        async loaded({ id }: { id: string }) {
          return id === 'button' ? this.page : undefined
        },
      },
      mdxForAllComponents: {
        page,
        async loaded() {
          return { button: this.page }
        },
      },
    }
    installMdxGuides({ queries })
    const one = queries.mdxForComponent.loaded
    const all = queries.mdxForAllComponents.loaded
    installMdxGuides({ queries })
    expect(queries.mdxForComponent.loaded).toBe(one)
    expect(queries.mdxForAllComponents.loaded).toBe(all)
    expect(await one({ id: 'missing' })).toBeUndefined()
    const expanded = { name: 'Button', docs: { button: resolveGuide(doc) } }
    expect(await one({ id: 'button' })).toEqual(expanded)
    expect(await all()).toEqual({ button: expanded })
    expect(doc.content).toBe('<DocsText />')
  })

  it('reports a changed payload instead of returning empty documentation', async () => {
    const queries = {
      mdxForComponent: {
        async loaded() {
          return { docs: { button: { content: 'text' } } }
        },
      },
      mdxForAllComponents: {
        async loaded() {
          return { button: {} }
        },
      },
    }
    installMdxGuides({ queries })
    await expect(queries.mdxForComponent.loaded()).rejects.toThrow(
      'page.docs.button',
    )
    await expect(queries.mdxForAllComponents.loaded()).rejects.toThrow(
      'page.docs',
    )
  })

  it.each(pages)('reads authored text for %s', path => {
    const mdx = readFileSync(path, 'utf8')
    const doc = resolveGuide({ path: './' + path, content: mdx })
    expect(doc.summary).toMatch(/[а-я]/i)
    expect(doc.content).not.toMatch(
      /<(DocsText|DocsState|DocsApi|Standard|Canvas|ChoiceModes)\b|\?raw/,
    )
    expect(doc.content).not.toMatch(/\]\(\.\.?\//)
    if (path.includes('/UI.')) {
      expect(doc.content).toContain('## Использование')
      expect(doc.content).toContain('https://quarelle.github.io/ru/api/ui/')
      expect(doc.content).toContain("from '@quarelle/ui'")
    } else {
      expect(doc.content?.match(/Story ID: /g)?.length ?? 0).toBe(
        mdx.match(/<Canvas /g)?.length ?? 0,
      )
      const imported = mdx.match(
        /import source from '.*?(docs\/ui-kit\/[^?]+)\?raw'/,
      )?.[1]
      expect(imported).toBeDefined()
      expect(doc.content).toContain(
        readFileSync(imported!, 'utf8').split(/\r?\n/)[0],
      )
    }
  })

  it('keeps introductory text and identifies the related story', () => {
    const path = 'apps/storybook-ui/stories/standards/typography.mdx'
    const { content } = resolveGuide({
      path,
      content: readFileSync(path, 'utf8'),
    })
    expect(content).toContain('Наследование в форме')
    expect(content).toContain('tessera-ui-kit-standards-typography--text-roles')
  })

  it('preserves Grid docs and failed reads', () => {
    for (const entry of [
      { path: 'apps/storybook-grid/stories/UI.Button.mdx', content: 'Grid' },
      { path: 'apps/storybook-ui/stories/UI.Button.mdx' },
    ])
      expect(resolveGuide(entry)).toBe(entry)
  })
})
