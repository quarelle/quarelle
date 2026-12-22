/**
 * Авторская поверхность `definePlugin` (ADR 0028, DP1, DP3, DP6, DP7, DP10–DP12, DP15, DP19): запись
 * по форме идентична ручной, hook-слайс без undefined под ключом id, поле фич —
 * `features`, `TOptions` задаётся один раз, слоты как функция аргументов.
 * Запуск: npx vitest run --config vitest.node.config.ts
 */
import { describe, expect, expectTypeOf, it } from 'vitest'

import type { TableFeature, TableState } from '../../libs/grid/types/src'
import type { TablePlugin } from '../../libs/grid/engine/src/extensions/pluginEntry'
import type { GridFeatures } from '../../libs/grid/engine/src/assembly/features'
import { columnSorting } from '../../libs/plugins/features/column-sorting/src'
import {
  definePlugin,
  type DefinePluginConfig,
  type PluginCellProps,
  type PluginCellStateProps,
  type PluginHeaderProps,
} from '../../libs/grid/engine/src/extensions/definePlugin'
import {
  buildGridFeatures,
  foldEntries,
} from '../../libs/grid/engine/src/assembly/features'

describe('definePlugin — слоты', () => {
  it('DP15: slots-функция получает аргументы фабрики — набор слотов зависит от опций', () => {
    const counted = definePlugin<{ enabled?: boolean; badge?: boolean }>()({
      id: 'counted',
      slots: o =>
        o.badge
          ? [{ id: 'badge', slot: 'statusBarSlot', component: () => null }]
          : [],
    })
    expect(counted({ badge: true }).slots?.map(slot => slot.id)).toEqual([
      'badge',
    ])
    expect(counted().slots).toEqual([])
  })
})

describe('definePlugin — запись', () => {
  const probeFeature: TableFeature = {}
  const column = {
    id: 'probe-column',
    side: 'leading' as const,
    order: 1,
    make: () => ({ id: 'probe-column' }),
  }
  const slot = {
    id: 'probe-slot',
    slot: 'statusBarSlot' as const,
    component: () => null,
  }

  it('satisfies сохраняет ключи фич и тип результата options', () => {
    type Options = { size: number }
    const config = {
      id: 'probe',
      features: { probeFeature },
      options: ({ size, enabled }) => ({
        probeSize: enabled === false ? 0 : size,
      }),
    } satisfies DefinePluginConfig<Options>
    const factory = definePlugin<Options>()(config)
    const entry = factory({ size: 3 })
    expectTypeOf(entry.features).toEqualTypeOf<
      typeof config.features | undefined
    >()
    expectTypeOf(config.options).returns.toEqualTypeOf<{ probeSize: number }>()
    expect(entry.options).toEqual({ probeSize: 3 })
  })

  it('DP1: фабрика даёт запись, свёртка которой совпадает со свёрткой ручной; компонент слота обёрнут каналами плагина', () => {
    const onPing = () => {}
    const factory = definePlugin<{ enabled?: boolean; size?: number }>()({
      id: 'probe',
      features: { probeFeature },
      options: o => ({ probeSize: o.size ?? 1 }),
      hooks: () => ({ onPing }),
      column,
      slots: [slot],
    })
    const manual = {
      id: 'probe',
      features: { probeFeature },
      options: { probeSize: 3 },
      hooks: { probe: { onPing } },
      column,
      slots: [slot],
    }
    const defined = factory({ size: 3 })
    // Компонент слота (DP9) и `make` колонки (DP20) definePlugin оборачивает
    // каналами — слот сверяем без компонента, колонку — по полям и результату `make`.
    const withoutComponents = (entry: {
      slots?: object[]
      column?: { make: () => unknown }
    }) => ({
      ...entry,
      slots: entry.slots?.map(
        ({ component: _component, ...rest }: any) => rest,
      ),
      column: entry.column && {
        ...entry.column,
        make: undefined,
        made: entry.column.make(),
      },
    })
    expect(withoutComponents(defined)).toMatchObject(withoutComponents(manual))
    expect(defined.slots?.[0].component).not.toBe(slot.component)

    const fold = (entry: object) => {
      const { options, slots, serviceColumns, hooks } = foldEntries([
        entry,
      ] as never) as unknown as Record<string, unknown>
      return { options, slots, serviceColumns, hooks }
    }
    expect(fold(withoutComponents(defined))).toEqual(
      fold(withoutComponents(manual)),
    )
  })

  it('DP3: hook-слайс лежит под id плагина, undefined-ключи отброшены', () => {
    const onPing = () => {}
    const entry = definePlugin<{
      enabled?: boolean
      onPing?: () => void
      onPong?: () => void
    }>()({
      id: 'probe',
      hooks: o => ({ onPing: o.onPing, onPong: o.onPong }),
    })({ onPing })
    expect(entry.hooks).toEqual({ probe: { onPing } })
    expect(Object.keys(entry.hooks?.probe ?? {})).toEqual(['onPing'])
  })

  it('DP10: фичи плагина — поле features; прежнее поле slot не читается', () => {
    const defined = definePlugin<{ enabled?: boolean }>()({
      id: 'probe',
      features: { probeFeature },
    })()
    expect(Object.keys(buildGridFeatures([defined]))).toContain('probeFeature')
    const legacy = { id: 'legacy', slot: { legacyFeature: probeFeature } }
    expect(Object.keys(buildGridFeatures([legacy as never]))).not.toContain(
      'legacyFeature',
    )
  })

  it('requires declared parameters and adds enabled to callbacks and calls', () => {
    const features = { probeFeature }
    const remote = definePlugin<{ url: string }>()({
      id: 'remote',
      features,
      options: ({ url, enabled }) => ({ url: url.trim(), enabled }),
      hooks: ({ url }) => ({ read: () => url }),
    })
    const plugin = remote({ url: ' /api ', enabled: false })
    expect(plugin.enabled).toBe(false)
    expect(plugin.options).toEqual({ url: '/api', enabled: false })
    expectTypeOf(plugin).toEqualTypeOf<TablePlugin<typeof features>>()
    expectTypeOf(remote).parameters.toEqualTypeOf<
      [{ url: string } & { enabled?: boolean }]
    >()
    expectTypeOf(remote).toBeCallableWith({ url: '/api' })
    expectTypeOf(remote).toBeCallableWith({ url: '/api', enabled: true })
  })

  it('allows omitted options with no required fields', () => {
    const basic = definePlugin()({ id: 'basic' })
    const optional = definePlugin<{ size?: number }>()({
      id: 'optional',
      options: ({ size = 10 }) => ({ size }),
    })
    expect(basic().id).toBe('basic')
    expect(basic({ enabled: false }).enabled).toBe(false)
    expect(optional().options).toEqual({ size: 10 })
    expect(optional({ enabled: true, size: 5 }).options).toEqual({ size: 5 })
  })

  it('DP12: TOptions задаётся один раз — o в options и hooks выводится без аннотации', () => {
    interface Opts {
      enabled?: boolean
      size?: number
    }
    const factory = definePlugin<Opts>()({
      id: 'probe',
      options: o => {
        expectTypeOf(o).toEqualTypeOf<Opts>()
        return { probeSize: o.size }
      },
      hooks: o => {
        expectTypeOf(o).toEqualTypeOf<Opts>()
        return {}
      },
    })
    expectTypeOf(factory).parameter(0).toEqualTypeOf<Opts | undefined>()
    expect(factory({ size: 2 }).options).toEqual({ probeSize: 2 })
  })
})

describe('definePlugin — типы слот-компонентов', () => {
  interface Opts {
    enabled?: boolean
  }
  const Ping = (props: PluginCellProps<{ onPing: () => void }>) => {
    props.hooks.onPing()
    return null
  }
  const Counter = (
    props: PluginCellStateProps<Record<never, never>, number>,
  ) => (props.state[0] > 0 ? null : null)

  it('DP6: компонент, написанный в слоте, получает типы хуков и состояния из деклараций плагина', () => {
    const plugin = definePlugin<Opts>()({
      id: 'inferred',
      state: () => 0,
      hooks: () => ({ onPing: () => {} }),
      slots: [
        {
          id: 'slot',
          slot: 'rightCellSlot',
          state: true,
          component: props => {
            expectTypeOf(props.hooks).toEqualTypeOf<{ onPing: () => void }>()
            expectTypeOf(props.state).toEqualTypeOf<
              [number, (next: number) => void]
            >()
            return null
          },
        },
      ],
    })
    expect(plugin().slots).toHaveLength(1)
  })

  it('DP7: компонент слота, ждущий хуки или состояние не того типа, не компилируется', () => {
    const matching = definePlugin<Opts>()({
      id: 'matching',
      hooks: () => ({ onPing: () => {} }),
      slots: [{ id: 'slot', slot: 'rightCellSlot', component: Ping }],
    })
    const otherHooks = definePlugin<Opts>()({
      id: 'otherHooks',
      // @ts-expect-error — компонент ждёт onPing, плагин объявил onPong
      hooks: () => ({ onPong: () => {} }),
      slots: [{ id: 'slot', slot: 'rightCellSlot', component: Ping }],
    })
    // @ts-expect-error — у плагина нет хуков, компонент их ждёт
    const noHooks = definePlugin<Opts>()({
      id: 'noHooks',
      slots: [{ id: 'slot', slot: 'rightCellSlot', component: Ping }],
    })
    const noState = definePlugin<Opts>()({
      id: 'noState',
      // @ts-expect-error — у плагина нет состояния, компонент его ждёт
      slots: [{ id: 'slot', slot: 'rightCellSlot', component: Counter }],
    })
    const otherState = definePlugin<Opts>()({
      id: 'otherState',
      state: () => 'text',
      slots: [
        // @ts-expect-error — состояние плагина — строка, компонент ждёт число
        { id: 'slot', slot: 'rightCellSlot', state: true, component: Counter },
      ],
    })
    const stateNotRequested = definePlugin<Opts>()({
      id: 'stateNotRequested',
      state: () => 0,
      // @ts-expect-error — слот не объявил state: true, компонент ждёт состояние
      slots: [{ id: 'slot', slot: 'rightCellSlot', component: Counter }],
    })
    const wrongSlot = definePlugin<Opts>()({
      id: 'wrongSlot',
      hooks: () => ({ onPing: () => {} }),
      // @ts-expect-error — компонент ячейки в слоте заголовка
      slots: [{ id: 'slot', slot: 'leftHeaderSlot', component: Ping }],
    })
    expect(
      [
        matching,
        otherHooks,
        noHooks,
        noState,
        otherState,
        stateNotRequested,
        wrongSlot,
      ].every(factory => typeof factory === 'function'),
    ).toBe(true)
  })

  it('DP19: компонент сервисной колонки, ждущий хуки не того типа, не компилируется', () => {
    const column = { id: 'probe', side: 'leading' as const, order: 1 }
    const PingHeader = (props: PluginHeaderProps<{ onPing: () => void }>) => {
      props.hooks.onPing()
      return null
    }
    const matching = definePlugin<Opts>()({
      id: 'matching',
      hooks: () => ({ onPing: () => {} }),
      column: {
        ...column,
        cell: Ping,
        header: PingHeader,
        make: () => ({ id: 'probe' }),
      },
    })
    const otherHooks = definePlugin<Opts>()({
      id: 'otherHooks',
      // @ts-expect-error — колонка ждёт onPing, плагин объявил onPong
      hooks: () => ({ onPong: () => {} }),
      column: { ...column, cell: Ping, make: () => ({ id: 'probe' }) },
    })
    // @ts-expect-error — у плагина нет хуков, заголовок колонки их ждёт
    const noHooks = definePlugin<Opts>()({
      id: 'noHooks',
      column: { ...column, header: PingHeader, make: () => ({ id: 'probe' }) },
    })
    expect(
      [matching, otherHooks, noHooks].every(
        factory => typeof factory === 'function',
      ),
    ).toBe(true)
  })
})

describe('definePlugin — где живут типы', () => {
  it('DP11: локальное состояние плагина не входит в глобальный тип состояния таблицы; срез стоковой фичи — входит', () => {
    const local = definePlugin<{ enabled?: boolean }>()({
      id: 'local',
      state: () => ({ note: 'x' }),
    })
    type LocalState = TableState<GridFeatures<[ReturnType<typeof local>]>>
    expectTypeOf<LocalState>().not.toHaveProperty('plugin:local')
    expectTypeOf<LocalState>().not.toHaveProperty('note')

    type SortingState = TableState<
      GridFeatures<[ReturnType<typeof columnSorting>]>
    >
    expectTypeOf<SortingState>().toHaveProperty('sorting')
    expect(local().id).toBe('local')
  })
})
