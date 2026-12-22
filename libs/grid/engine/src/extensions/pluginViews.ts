import { createAtom, useSelector } from '@tanstack/react-store'
import { shallowEqual } from '../state/reactivity'

type Views = Readonly<Record<string, unknown>>

interface ViewSource {
  id: string
  enabled?: boolean
  views?: Views
}

/** Attach built-in renderers without exposing views through the public factory type. */
export function attachPluginViews(entry: ViewSource, views: Views) {
  entry.views = { ...entry.views, ...views }
}

function collect(entries: readonly ViewSource[]): Views {
  const next: Record<string, unknown> = {}
  for (const entry of entries) {
    if (!entry.views || entry.enabled === false) continue
    for (const [role, view] of Object.entries(entry.views)) {
      // Общий загрузчик меню доступен и действиям других плагинов той же таблицы.
      if (view !== undefined)
        next[role === 'ActionMenus' ? role : entry.id + '/' + role] = view
    }
  }
  return next
}
export const createPluginViews = (entries: readonly ViewSource[]) =>
  createAtom(collect(entries))
export type PluginViews = ReturnType<typeof createPluginViews>
const empty = createPluginViews([])
export function updatePluginViews(
  store: PluginViews,
  entries: readonly ViewSource[],
) {
  if (!entries.some(entry => entry.views) && !Object.keys(store.get()).length)
    return
  const next = collect(entries)
  if (!shallowEqual(store.get(), next)) store.set(next)
}
export function usePluginView<T>(
  source: PluginViews | undefined,
  key: string,
): T | undefined {
  return useSelector(source ?? empty, views => views[key] as T | undefined)
}
