import { resolveGuide, type GuideEntry } from './mdxGuides.ts'

type Page = { docs: Record<string, GuideEntry> }
type Queries = {
  mdxForComponent: { loaded(input: { id: string }): Promise<Page | undefined> }
  mdxForAllComponents: { loaded(): Promise<Record<string, Page>> }
}

const installed = new WeakSet<object>()
const incompatible = (field: string) =>
  new Error('Storybook MCP: incompatible addon-docs/mdx API at ' + field)

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function resolvePage(page: Page) {
  if (!record(page?.docs)) throw incompatible('page.docs')
  return {
    ...page,
    docs: Object.fromEntries(
      Object.entries(page.docs).map(([id, doc]) => {
        if (
          typeof doc?.path !== 'string' ||
          (doc.content !== undefined && typeof doc.content !== 'string')
        )
          throw incompatible('page.docs.' + id)
        return [id, resolveGuide(doc)]
      }),
    ),
  }
}

// Dev reads MDX through addon-docs directly, bypassing experimental_manifests.
// Validate both hooks before replacing either one.
export function installMdxGuides(service: unknown) {
  if (!record(service) || !record(service.queries))
    throw incompatible('queries')
  const queries = service.queries
  if (installed.has(queries)) return
  for (const name of ['mdxForComponent', 'mdxForAllComponents']) {
    const query = queries[name]
    if (
      !record(query) ||
      typeof query.loaded !== 'function' ||
      !Object.getOwnPropertyDescriptor(query, 'loaded')?.writable
    )
      throw incompatible('queries.' + name + '.loaded')
  }
  const { mdxForComponent, mdxForAllComponents } = queries as Queries
  const one = mdxForComponent.loaded.bind(mdxForComponent)
  const all = mdxForAllComponents.loaded.bind(mdxForAllComponents)
  mdxForComponent.loaded = async input => {
    const page = await one(input)
    return page === undefined ? undefined : resolvePage(page)
  }
  mdxForAllComponents.loaded = async () => {
    const pages = await all()
    if (!record(pages)) throw incompatible('mdxForAllComponents result')
    return Object.fromEntries(
      Object.entries(pages).map(([id, page]) => [id, resolvePage(page)]),
    )
  }
  installed.add(queries)
}

export async function provideGuides() {
  const { getService, MDX_SERVICE_ID } =
    await import('storybook/internal/core-server')
  if (typeof getService !== 'function' || MDX_SERVICE_ID !== 'addon-docs/mdx')
    throw incompatible('storybook/internal/core-server')
  installMdxGuides(getService(MDX_SERVICE_ID, { internal: true }))
}
