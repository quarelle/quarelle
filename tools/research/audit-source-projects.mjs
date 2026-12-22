import {
  sourceEntries,
  sourceProjects as projects,
} from '../workspace/sourceCatalog.mjs'

export function auditSourceProjects(assignments, edges, externalLinks, groups) {
  const files = [...assignments.keys()].sort()
  const violations = []
  const membership = new Map()
  const roots = Object.entries(projects).sort(
    ([, a], [, b]) => b.root.length - a.root.length,
  )
  for (const file of files) {
    const match = roots.find(([, p]) =>
      ('src/' + file).startsWith(p.root + '/'),
    )
    if (!match) {
      if (
        sourceEntries['src/' + file.replace(/\.tsx?$/, '')] !==
        assignments.get(file)?.owner
      )
        violations.push({ unassigned: file })
      continue
    }
    const [name, project] = match
    if (!project.owners.includes(assignments.get(file)?.owner))
      violations.push({ name, file })
    membership.set(file, name)
  }
  for (const { path, spec } of externalLinks) {
    const name = membership.get(path)
    if (name && !projects[name].external.includes(spec))
      violations.push({ name, path, spec })
  }
  // Model the existing root project too. Even unrelated consumers and
  // dependencies can become a two-way edge when contracted into one root.
  function projectGraph(projectOf) {
    const links = edges.flatMap(({ path, target, kind }) => {
      if (
        kind === 'style' &&
        target.endsWith('/tokens.css') &&
        path === 'lib/ui/theme/theme.css'
      )
        return []
      const from = projectOf(path)
      const to = projectOf(target)
      return from === to ? [] : [{ from, to, path, target, kind }]
    })
    return {
      links,
      cycles: groups(links, [...new Set(files.map(projectOf))].sort()),
    }
  }
  // Token definitions are assembled by the theme and carry no runtime dependency.
  const proposed = projectGraph(file => membership.get(file) ?? 'root')
  for (const link of proposed.links)
    if (
      link.from !== 'root' &&
      !projects[link.from].dependencies.includes(link.to)
    )
      violations.push(link)
  violations.push(...proposed.cycles)

  const byDirectory = {}
  for (const dir of [
    'lib/ui/selection/',
    'lib/core/localization/',
    'lib/core/rowEngine/',
    'lib/core/definePlugin/',
    'lib/core/keyboardNavigation/',
  ]) {
    const graph = projectGraph(file => (file.startsWith(dir) ? dir : 'root'))
    byDirectory[dir] = {
      incoming: graph.links.filter(e => e.to === dir).length,
      outgoing: graph.links.filter(e => e.from === dir),
      cycles: graph.cycles,
    }
  }
  const links = edges.map(({ path: from, target: to, kind }) => ({
    from,
    to,
    kind,
  }))
  const cycles = groups(links, files).map(members => {
    const owners = [...new Set(members.map(f => assignments.get(f).owner))]
    // Keep the upstream pair visible in the report. No other file may join it.
    const virtualCorePair =
      owners.length === 1 &&
      owners[0] === 'core-runtime' &&
      members.length === 2 &&
      members.includes('vendor/tanstack-virtual/virtual-core/index.ts') &&
      members.includes(
        'vendor/tanstack-virtual/virtual-core/lazy-measurements.ts',
      )
    if (!virtualCorePair) violations.push({ owners, members })
    return {
      owners,
      files: members,
      links: links.filter(
        e => members.includes(e.from) && members.includes(e.to),
      ),
    }
  })
  return {
    files: files.length,
    links: links.length,
    cycles,
    withoutExplicitTypes: groups(
      links.filter(e => e.kind !== 'type'),
      files,
    ),
    projects,
    proposed,
    byDirectory,
    violations,
  }
}
