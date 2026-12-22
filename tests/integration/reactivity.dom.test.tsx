// @vitest-environment happy-dom
/**
 * ДОКАЗАТЕЛЬСТВО гранулярных ре-рендеров: `useSlice(table, key)` перерисовывает
 * компонент только при изменении СВОЕГО среза. Это React-уровень поверх
 * store-гранулярности.
 * Запуск: npx vitest run --config vitest.node.config.ts
 */
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import {
  columnVisibilityFeature,
  constructTable,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_alphanumeric,
  tableFeatures,
} from '@tanstack/react-table'
import { storeReactivityBindings } from '../../node_modules/@tanstack/table-core/dist/store-reactivity-bindings.js'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { commonFeature } from '../../libs/grid/engine/src/assembly/commonFeature'
import {
  shallowEqual,
  useSlice,
  useTableState,
} from '../../libs/grid/engine/src/state/reactivity'

// act без предупреждений.
;(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true

const makeTable = () => {
  const features = tableFeatures({
    coreReactivityFeature: storeReactivityBindings(),
    commonFeature,
    rowSortingFeature,
    columnVisibilityFeature,
    sortedRowModel: createSortedRowModel(),
    sortFns: { alphanumeric: sortFn_alphanumeric },
  })
  return constructTable({
    features,
    data: [{ id: '1', name: 'A' }],
    columns: [{ id: 'name', accessorKey: 'name', sortFn: 'alphanumeric' }],
    getRowId: (row: { id: string }) => row.id,
  } as never) as any
}

let sortingRenders = 0
let visibilityRenders = 0

const SortingView = ({ table }: { table: any }) => {
  useSlice(table, 'sorting' as never)
  sortingRenders++
  return null
}
const VisibilityView = ({ table }: { table: any }) => {
  useSlice(table, 'columnVisibility' as never)
  visibilityRenders++
  return null
}

let container: HTMLElement
let root: ReturnType<typeof createRoot>

beforeEach(() => {
  sortingRenders = 0
  visibilityRenders = 0
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

describe('Гранулярные ре-рендеры на table.atoms', () => {
  it('ST1: useSlice перерисовывает подписчика своего среза и не трогает подписчика чужого', () => {
    const table = makeTable()
    act(() => {
      root.render(
        <>
          <SortingView table={table} />
          <VisibilityView table={table} />
        </>,
      )
    })

    let sortingBase = sortingRenders
    let visibilityBase = visibilityRenders
    act(() => table.setSorting([{ id: 'name', desc: false }]))
    expect(sortingRenders).toBe(sortingBase + 1)
    expect(visibilityRenders).toBe(visibilityBase)

    sortingBase = sortingRenders
    visibilityBase = visibilityRenders
    act(() => table.setColumnVisibility({ name: false }))
    expect(visibilityRenders).toBe(visibilityBase + 1)
    expect(sortingRenders).toBe(sortingBase)
  })
})

describe('useTableState', () => {
  it('updates only when the projection changes and follows a replacement table', () => {
    const first = makeTable()
    const next = makeTable()
    const renders: boolean[] = []
    function View({ table }: { table: ReturnType<typeof makeTable> }) {
      const { sorted } = useTableState(table, state => ({
        sorted: (state as { sorting: unknown[] }).sorting.length > 0,
      }))
      renders.push(sorted)
      return null
    }
    act(() => root.render(<View table={first} />))
    act(() => first.setColumnVisibility({ name: false }))
    expect(renders).toEqual([false])
    act(() => first.setSorting([{ id: 'name', desc: false }]))
    act(() => first.setSorting([{ id: 'name', desc: true }]))
    expect(renders).toEqual([false, true])
    act(() => root.render(<View table={next} />))
    act(() => first.setSorting([]))
    act(() => next.setSorting([{ id: 'name', desc: true }]))
    expect(renders).toEqual([false, true, false, true])
  })

  it.each([
    ['Set', new Set([1]), new Set([2])],
    ['Map', new Map([['a', 1]]), new Map([['a', 2]])],
    ['Date', new Date(0), new Date(1)],
    ['keys', { a: undefined }, { b: undefined }],
  ] as const)(
    'publishes the new %s result exactly once',
    (_, before, after) => {
      const table = makeTable()
      const renders: unknown[] = []
      function View() {
        const value = useTableState(table, state =>
          (state as { sorting: unknown[] }).sorting.length ? after : before,
        )
        renders.push(value)
        return null
      }
      act(() => root.render(<View />))
      act(() => table.setSorting([{ id: 'name', desc: false }]))
      act(() => table.setColumnVisibility({ name: false }))
      expect(renders).toHaveLength(2)
      expect(renders[0]).toBe(before)
      expect(renders[1]).toBe(after)
    },
  )
})

it('compares only direct fields of arrays and plain records', () => {
  const key = Symbol()
  const item = {}
  expect(shallowEqual({ a: 1, b: item }, { b: item, a: 1 })).toBe(true)
  expect(shallowEqual([item, NaN], [item, NaN])).toBe(true)
  expect(shallowEqual([{}], [{}])).toBe(false)
  expect(shallowEqual([], Array(1))).toBe(false)
  expect(shallowEqual([], {})).toBe(false)
  expect(shallowEqual({ [key]: 1 }, { [key]: 2 })).toBe(false)
  expect(shallowEqual(new Set([1]), new Set([1]))).toBe(false)
  expect(shallowEqual(Object.create(null), {})).toBe(false)
})
