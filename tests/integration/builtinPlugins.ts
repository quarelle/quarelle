/**
 * Встроенные плагины — все фабрики входа `@quarelle/plugins` (ADR 0036).
 * Перечисляются по экспортам, а не списком: новый плагин попадает в контрактные
 * тесты (PQ1, PQ4) сам.
 */
import * as plugins from '../../packages/plugins/src/features'

type Entry = { id: string; diagnose?: unknown }

const isEntry = (value: unknown): value is Entry =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as Entry).id === 'string'

const entryOf = (name: string, value: unknown): Entry | undefined => {
  // Вход также экспортирует React-компоненты и хуки. Их нельзя вызывать как фабрики.
  if (typeof value !== 'function' || /^[A-Z]|^use[A-Z]/.test(name))
    return undefined
  try {
    const entry = (value as () => unknown)()
    return isEntry(entry) ? entry : undefined
  } catch {
    return undefined
  }
}

export const builtinPluginEntries = (): Entry[] =>
  Object.entries(plugins).flatMap(([name, value]) => entryOf(name, value) ?? [])

/** Имена экспортов-фабрик входа `/plugins` (ADR 0106). */
export const pluginFactoryNames = (): string[] =>
  Object.entries(plugins).flatMap(([name, value]) =>
    entryOf(name, value) ? [name] : [],
  )

/** Фабрики входа `/plugins` по имени экспорта (ADR 0163). */
export const pluginFactories = (): [string, (args?: unknown) => unknown][] =>
  Object.entries(plugins).flatMap(([name, value]) =>
    entryOf(name, value) ? [[name, value as (args?: unknown) => unknown]] : [],
  )
