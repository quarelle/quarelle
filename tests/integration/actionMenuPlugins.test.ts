import type { PluginEntry } from '../../libs/grid/engine/src/extensions/pluginEntry'
import { expect, test } from 'vitest'
import { edges, edgeKey } from '../architecture/importGraph'
import {
  createPluginViews,
  updatePluginViews,
} from '../../libs/grid/engine/src/extensions/pluginViews'
import {
  actionMenus,
  columnAggregation,
  columnPinning,
  columnSorting,
  headerActionMenu,
  rowActionMenu,
  rowPinning,
} from '../../packages/plugins/src/features'

test('OAM1: поставщики меню разделяют один загрузчик, подключения изолированы по таблицам', () => {
  const first = createPluginViews([columnPinning(), rowActionMenu()])
  const second = createPluginViews([
    columnSorting(),
    headerActionMenu({ enabled: false }),
  ])
  const menus = first.get().ActionMenus
  expect(menus).toBeDefined()
  expect(second.get().ActionMenus).toBeUndefined()
  for (const entry of [
    actionMenus(),
    columnAggregation(),
    rowPinning(),
    headerActionMenu(),
    rowActionMenu(),
    columnPinning(),
  ]) {
    updatePluginViews(second, [entry])
    expect(second.get().ActionMenus).toBe(menus)
    updatePluginViews(second, [{ ...entry, enabled: false }])
    expect(second.get().ActionMenus).toBeUndefined()
  }
  expect(first.get().ActionMenus).toBe(menus)
})

test('Хранилище представлений не зависит от сборки фич даже через типы', () => {
  const graph = edges()
  const reachable = new Set(['libs/grid/engine/src/extensions/pluginViews.ts'])
  for (const path of reachable) {
    for (const { from, to } of graph) {
      if (from.path === path) reachable.add(to.path)
    }
  }
  expect(reachable.has('libs/grid/engine/src/assembly/features.ts')).toBe(false)
})

test('Обновление одной роли сохраняет другие роли и пропускает равнозначные карты', () => {
  const first = { id: 'a', views: { Header: () => null } }
  const second = { id: 'b', views: { Header: () => null } }
  const store = createPluginViews([first, second])
  const initial = store.get()
  updatePluginViews(store, [{ ...first, views: { ...first.views } }, second])
  expect(store.get()).toBe(initial)
  updatePluginViews(store, [{ ...first, enabled: false }, second])
  expect(store.get()).toEqual({ 'b/Header': second.views.Header })
})

test('Подмена MenuHost сохраняет приоритет', () => {
  const Menu = () => null
  const product: PluginEntry = headerActionMenu({ components: { Menu } })
  expect(product.views?.Menu).toBe(Menu)
  expect(product.views?.MenuHost).toBeDefined()
  expect(product.views?.ActionMenus).toBeUndefined()
})

test('MDEP1: загрузчик не импортирует реализацию меню, UI не импортирует модель команд', () => {
  const root = 'libs/plugins/action-menu/src/'
  const consumers = new Set([
    'libs/grid/rendering/src/header/headerActions/ActionMenu.lazy.tsx',
    'libs/grid/engine/src/actions/headerActions/menuViewContract.ts',
  ])
  const implementations = new Set(
    [
      'ActionMenu.tsx',
      'ActionInlineMenu.tsx',
      'ActionMenus.ts',
      'actionMenuViews.ts',
    ].map(file => root + file),
  )
  const paths = new Set(edges().flatMap(({ from, to }) => [from.path, to.path]))
  for (const path of [...consumers, ...implementations])
    expect(paths.has(path), path).toBe(true)
  const forbidden = edges().filter(
    ({ from, to }) =>
      (consumers.has(from.path) && implementations.has(to.path)) ||
      (from.layer === 'ui' &&
        to.path === 'libs/grid/engine/src/actions/menuModel.ts'),
  )
  expect(forbidden.map(edgeKey)).toEqual([])
})
