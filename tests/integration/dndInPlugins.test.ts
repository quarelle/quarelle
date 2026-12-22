/**
 * Перетаскивание в плагинах (ADR 0168): dnd-kit и логика — в `rowDragging` и
 * `columnDragging`, общее — в `shared/`, грид и ядро их не импортируют.
 * Запуск: npx vitest run --config vitest.node.config.ts dndInPlugins
 */
import { describe, expect, it } from 'vitest'

import { LAYER_EDGES } from '../architecture/architecture.baseline'
import { edgeKey, edges, modules, sourceOf } from '../architecture/importGraph'

const DRAG_PLUGINS = ['rowDragging', 'columnDragging']

/** Импорт dnd-kit: `from '…'`, голый `import '…'` и `import('…')`. */
const DND_KIT_IMPORT = /(?:\bfrom|\bimport)\s*\(?\s*'@dnd-kit\//

describe('перетаскивание в плагинах (ADR 0168)', () => {
  it('DM1: грид и ядро не импортируют @dnd-kit/*, rowDragging и columnDragging; плагины перетаскивания не импортируют грид; в базе LB1 таких рёбер нет', () => {
    expect(
      modules()
        .filter(module => module.layer === 'grid' || module.layer === 'core')
        .filter(module => DND_KIT_IMPORT.test(sourceOf(module.path)))
        .map(module => module.path),
    ).toEqual([])
    expect(
      edges()
        .filter(
          ({ from, to }) =>
            (from.layer === 'grid' || from.layer === 'core') &&
            DRAG_PLUGINS.includes(to.plugin ?? ''),
        )
        .map(edgeKey),
    ).toEqual([])
    expect(
      edges()
        .filter(
          ({ from, to }) =>
            DRAG_PLUGINS.includes(from.plugin ?? '') && to.layer === 'grid',
        )
        .map(edgeKey),
    ).toEqual([])
    expect(
      Object.keys(LAYER_EDGES).filter(edge =>
        /rowDragging|columnDragging|grid\/dnd\/|handleMenu/.test(edge),
      ),
    ).toEqual([])
  })

  it('DM3: сенсоры и доступность dnd-kit, модель ручки и её контекст — в shared/dnd, модель меню ручки — в shared/handleMenu; представления ручки и меню и их хуки — в shared/; columnSizing берёт меню ручки из shared/; в гриде папок dnd и handleMenu нет', () => {
    const paths = new Set(modules().map(module => module.path))
    expect(
      [
        'libs/plugins/dnd/src/parameters.ts',
        'libs/plugins/dnd/src/DragHandler.tsx',
        'libs/plugins/dnd/src/ItemSortableContext.tsx',
        'libs/plugins/handle-menu/src/HandleMenu.tsx',
        'libs/plugins/dnd/src/controls/DragHandle.tsx',
        'libs/plugins/dnd/src/controls/DragCloud.tsx',
        'libs/plugins/dnd/src/OverlayBodyRow.tsx',
        'libs/plugins/dnd/src/OverlayHeadCell.tsx',
        'libs/plugins/handle-menu/src/controls/HandleMenuPopup.tsx',
        'libs/plugins/popup/src/useCloseOnGridScroll.ts',
        'libs/plugins/popup/src/useMenuLeave.ts',
      ].filter(path => !paths.has(path)),
    ).toEqual([])
    expect(
      [...paths].filter(path =>
        /^libs\/grid\/.*(dnd|handleMenu|handle-menu)\//.test(path),
      ),
    ).toEqual([])
    expect(
      edges()
        .filter(
          ({ from }) =>
            from.path ===
            'libs/plugins/features/column-sizing/src/ResizeHandler.tsx',
        )
        .map(({ to }) => to.path)
        .filter(path => path.includes('/handle-menu/')),
    ).toEqual(['libs/plugins/handle-menu/src/HandleMenu.tsx'])
    // Модель рисует контрол таблицы.
    const targets = (path: string) =>
      edges()
        .filter(({ from }) => from.path === path)
        .map(({ to }) => to.path)
    expect(targets('libs/plugins/dnd/src/DragHandler.tsx')).toContain(
      'libs/plugins/dnd/src/controls/DragHandle.tsx',
    )
    expect(targets('libs/plugins/handle-menu/src/HandleMenu.tsx')).toContain(
      'libs/plugins/handle-menu/src/controls/HandleMenuPopup.tsx',
    )
  })
})
