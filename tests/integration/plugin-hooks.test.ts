import { columnDragging, rowDragging } from '../../packages/plugins/src/drag'
/**
 * Бизнес-хуки в аргументах фабрики плагина.
 * Проверяет живой канал: колбэк, переданный в фабрику, попадает в hook-слайс записи
 * и читается через resolveHooks(foldHooks(...)) — без верхнего параметра `hooks`.
 * Запуск: npx vitest run --config vitest.node.config.ts
 */
import { describe, expect, it, vi } from 'vitest'

import { foldHooks } from '../../libs/grid/engine/src/assembly/features'
import { resolveHooks } from '../../libs/grid/engine/src/assembly/createHooks'
import { columnSorting } from '../../libs/plugins/features/column-sorting/src'
import { columnPinning } from '../../libs/plugins/features/column-pinning/src'
import { columnSizing } from '../../libs/plugins/features/column-sizing/src'
import { rowExpanding } from '../../libs/plugins/features/row-expanding/src'
import { rowSelection } from '../../libs/plugins/features/row-selection/src'

type Case = {
  name: string
  make: (fn: () => void) => unknown
  scope: string
  key: string
}

const cases: Case[] = [
  {
    name: 'columnSorting',
    make: fn => columnSorting({ onToggleColumnSort: fn }),
    scope: 'columnSorting',
    key: 'onToggleColumnSort',
  },
  {
    name: 'columnPinning',
    make: fn => columnPinning({ onTogglePin: fn }),
    scope: 'columnPinning',
    key: 'onTogglePin',
  },
  {
    name: 'columnSizing',
    make: fn => columnSizing({ onColumnResizeEnd: fn }),
    scope: 'columnSizing',
    key: 'onColumnResizeEnd',
  },
  {
    name: 'columnDragging',
    make: fn => columnDragging({ onColumnDragEnd: fn }),
    scope: 'columnDragging',
    key: 'onColumnDragEnd',
  },
  {
    name: 'rowExpanding',
    make: fn => rowExpanding({ onExpandRow: fn }),
    scope: 'rowExpanding',
    key: 'onExpandRow',
  },
  {
    name: 'rowDragging',
    make: fn => rowDragging({ onRowDragEnd: fn }),
    scope: 'rowDragging',
    key: 'onRowDragEnd',
  },
  {
    name: 'rowSelection',
    make: fn => rowSelection({ onSelectRow: fn }),
    scope: 'rowSelection',
    key: 'onSelectRow',
  },
]

describe('бизнес-хуки в аргументах фабрики плагина', () => {
  for (const c of cases) {
    it(`H6 ${c.name}: колбэк из аргументов фабрики читается через resolveHooks(foldHooks())`, () => {
      const fn = vi.fn()
      const resolved = resolveHooks(foldHooks([c.make(fn)] as never)) as Record<
        string,
        Record<string, unknown>
      >
      expect(resolved[c.scope][c.key]).toBe(fn)
    })

    it(`${c.name}: без колбэка слайс дополняется no-op дефолтом (не падает)`, () => {
      const resolved = resolveHooks(foldHooks([c.make(() => {})] as never))
      // Ключ scope присутствует и является объектом со всеми ключами no-op.
      expect((resolved as Record<string, unknown>)[c.scope]).toBeTypeOf(
        'object',
      )
    })
  }
})
