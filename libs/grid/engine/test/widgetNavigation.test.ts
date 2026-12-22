import { expect, test, vi } from 'vitest'
import {
  declareLazyWidget,
  createWidgetNavigation,
  type WidgetDestination,
} from '../src/navigation/widgetNavigation'

const target = { widget: 'settings', section: 'columns' } as const
const source = { origin: {} as HTMLElement }
const load = async () => {}
const destination = (): WidgetDestination => ({
  canOpen: () => true,
  open: vi.fn(async () => 'opened' as const),
})
const tick = () => new Promise(resolve => setTimeout(resolve, 0))

test('WNAV2: disabled, missing and removed destinations stay local to the table', async () => {
  const nav = createWidgetNavigation({ options: { logLevel: 'silent' } })
  expect(Object.keys(nav).sort()).toEqual(['canOpen', 'open', 'register'])
  const other = createWidgetNavigation({ options: { logLevel: 'silent' } })
  const neighbor = destination()
  other.register('settings', neighbor)
  const handler = destination()
  let disabled = true
  const columns = new Set(['name'])
  handler.canOpen = () => !disabled && columns.size > 0
  declareLazyWidget(nav, 'settings', () => true, load)
  const off = nav.register('settings', handler)
  expect(await nav.open(target, source)).toBe('unavailable')
  disabled = false
  expect(nav.canOpen(target)).toBe(true)
  columns.clear()
  expect(await nav.open(target, source)).toBe('unavailable')
  off()
  columns.add('name')
  expect(await nav.open(target, source)).toBe('unavailable')
  expect(handler.open).not.toHaveBeenCalled()
  expect(neighbor.open).not.toHaveBeenCalled()
})
test('a throwing availability check is contained', async () => {
  const nav = createWidgetNavigation({ options: { logLevel: 'silent' } })
  nav.register('settings', {
    ...destination(),
    canOpen() {
      throw Error('check')
    },
  })
  expect(nav.canOpen(target)).toBe(false)
  expect(await nav.open(target, source)).toBe('failed')
})
test('WNAV3: load failure, replacement, late mount and toolbar cleanup', async () => {
  const nav = createWidgetNavigation({ options: { logLevel: 'silent' } })
  declareLazyWidget(
    nav,
    'settings',
    () => true,
    async () => {
      throw Error('load')
    },
  )
  expect(await nav.open(target, source)).toBe('failed')
  const old = declareLazyWidget(nav, 'settings', () => true, load)
  const first = nav.open(target, source)
  await tick()
  const remove = declareLazyWidget(nav, 'settings', () => true, load)
  old()
  expect(await Promise.race([first, tick()])).toBe('cancelled')
  const second = nav.open(target, source)
  remove()
  expect(await second).toBe('cancelled')
  declareLazyWidget(nav, 'settings', () => true, load)
  const third = nav.open(target, source)
  const latest = nav.open(target, source)
  await tick()
  nav.register('settings', destination())
  expect(await third).toBe('cancelled')
  expect(await latest).toBe('opened')
})
test('a mounted handler owns the lazy request until completion', async () => {
  const nav = createWidgetNavigation({ options: { logLevel: 'silent' } })
  const cleanup = declareLazyWidget(nav, 'settings', () => true, load)
  const result = nav.open(target, source)
  let signal: AbortSignal | undefined
  const handler: WidgetDestination = {
    canOpen: () => true,
    open: (_, __, current) => {
      signal = current
      return new Promise(() => {})
    },
  }
  const off = nav.register('settings', handler)
  await tick()
  expect(signal?.aborted).toBe(false)
  off()
  expect(signal?.aborted).toBe(true)
  cleanup()
  expect(await result).toBe('cancelled')
  const stale = nav.register('settings', handler)
  const next = nav.open(target, source)
  nav.register('settings', handler)
  stale()
  expect(await next).toBe('cancelled')
  expect(nav.canOpen(target)).toBe(true)
})

test('availability is checked again after loading even if the destination mounted first', async () => {
  const nav = createWidgetNavigation()
  let complete!: () => void
  const loading = new Promise<void>(resolve => {
    complete = resolve
  })
  declareLazyWidget(
    nav,
    'settings',
    () => true,
    () => loading,
  )
  const result = nav.open(target, source)
  const handler = destination()
  const columns = new Set(['name'])
  handler.canOpen = () => columns.size > 0
  nav.register('settings', handler)
  columns.clear()
  complete()
  expect(await result).toBe('unavailable')
  expect(handler.open).not.toHaveBeenCalled()
})
