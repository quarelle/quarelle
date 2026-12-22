// Диагностика LB4. Не меняет граф и вердикт основной проверки.
import { gzipSync } from 'node:zlib'

export function staticChunks(chunks) {
  const files = new Map(chunks.map(chunk => [chunk.fileName, chunk]))
  const initial = new Set(chunks.filter(chunk => chunk.isEntry))
  for (const chunk of initial) {
    for (const name of chunk.imports) {
      const dependency = files.get(name)
      if (dependency) initial.add(dependency)
    }
  }
  return initial
}

function measure({ chunks, gzip }) {
  const initial = [...staticChunks(chunks)].reduce(
    (sum, chunk) => sum + gzipSync(chunk.code).length,
    0,
  )
  return { initial, deferred: gzip - initial, total: gzip }
}

export async function reportGrid(grid, rebuild) {
  const initial = staticChunks(grid.chunks)
  const groups = new Map()
  for (const chunk of grid.chunks) {
    for (const [id, module] of Object.entries(chunk.modules)) {
      if (!module.renderedLength) continue
      const path = id.replaceAll('\\', '/').split('/dist/')[1]
      const group =
        path
          ?.split('/')
          .slice(0, path.startsWith('lib/ui/') ? 3 : 2)
          .join('/') || 'other'
      const row = groups.get(group) ?? { group, initial: 0, deferred: 0 }
      row[initial.has(chunk) ? 'initial' : 'deferred'] += module.renderedLength
      groups.set(group, row)
    }
  }
  console.log('[DataGrid] renderedLength до итогового сжатия, по каталогам')
  console.table(
    [...groups.values()].sort(
      (a, b) => b.initial + b.deferred - a.initial - a.deferred,
    ),
  )

  // В каждом эксперименте заново собираем исходный вход, меняя одну границу.
  const rows = [{ external: '—', ...measure(grid), delta: 0 }]
  for (const [external, pattern] of [
    ['UI Kit', /\/dist\/lib\/ui\//],
    ['Base UI', /\/dist\/node_modules\/@base-ui\//],
    ['Floating UI', /\/dist\/node_modules\/@floating-ui\//],
    ['Shortcuts', /\/dist\/lib\/grid\/Shortcuts\//],
    ['Toolbar', /\/dist\/lib\/grid\/Toolbar\/Toolbar\.js$/],
    [
      'ViewSettingsPopover',
      /\/dist\/lib\/grid\/ViewSettings\/ViewSettingsPopover\.js$/,
    ],
    ['ActionMenus', /\/dist\/lib\/shared\/actionMenu\/ActionMenus\.js$/],
    ['FullTextPopover', /\/dist\/lib\/grid\/FullTextPopover\.js$/],
  ]) {
    const result = await rebuild(pattern)
    rows.push({ external, ...measure(result), delta: result.gzip - grid.gzip })
  }
  console.log(
    '[DataGrid] Байты gzip. Условное исключение зависимостей, разницы не суммируются',
  )
  console.table(rows)
}
