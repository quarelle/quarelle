/**
 * Стражи слоёв (ADR 0163): граф импортов, хозяин модуля ядра, собственные опции плагинов,
 * `ColumnMeta`, касты опций и строка «Слой» в ADR. Нарушения сверяются с базой
 * `architecture.baseline.ts`, которая только сокращается.
 * Запуск: npx vitest run --config vitest.node.config.ts layerBoundaries
 */
import { describe, expect, it } from 'vitest'

import {
  COLUMN_META_AUGMENTATIONS,
  CORE_PLUGIN_API,
  CORE_PLUGIN_ONLY,
  FOREIGN_OPTION_READS,
  LAYER_EDGES,
  OPTION_CASTS,
} from './architecture.baseline'
import {
  adrsWithoutLayer,
  columnMetaAugmentations,
  corePluginOnlyModules,
  foreignOptionReads,
  hasLayerHeader,
  isAllowed,
  layerViolations,
  optionCasts,
} from './layerRules'

const TYPES_TIMEOUT = 120_000

/** Нарушения вне базы, записи базы без нарушения и записи без причины. */
const expectBaseline = (
  actual: readonly string[],
  baseline: Record<string, string>,
) => {
  const unlisted = actual.filter(key => !(key in baseline))
  const stale = Object.keys(baseline).filter(key => !actual.includes(key))
  const unexplained = Object.entries(baseline)
    .filter(([, reason]) => reason.length < 10)
    .map(([key]) => key)
  expect({ unlisted, stale, unexplained }).toEqual({
    unlisted: [],
    stale: [],
    unexplained: [],
  })
}

describe('границы слоёв (ADR 0163)', () => {
  it('общие адаптеры используют контракты полей без импорта реестра грида', () => {
    for (const path of [
      'libs/plugins/calendar/src/controls.tsx',
      'libs/plugins/options/src/SelectAdapter.tsx',
    ]) {
      const from = { layer: 'shared', path } as const
      expect(
        isAllowed({
          from,
          to: {
            layer: 'core',
            path: 'libs/grid/engine/src/values/fieldRoles.ts',
          },
          typeOnly: true,
        }),
      ).toBe(true)
      for (const typeOnly of [true, false]) {
        expect(
          isAllowed({
            from,
            to: {
              layer: 'grid',
              path: 'libs/grid/rendering/src/controls/components.tsx',
            },
            typeOnly,
          }),
        ).toBe(false)
      }
    }
  })
  it('общий вид плагина видит служебный вход, но не внутренности грида', () => {
    const from = {
      layer: 'shared',
      path: 'libs/plugins/dnd/src/OverlayBodyRow.tsx',
    } as const
    for (const typeOnly of [true, false]) {
      for (const [path, allowed] of [
        ['libs/grid/rendering/src/cells/CellWrapperContent/index.ts', true],
        ['libs/grid/rendering/src/composition/DataGrid.tsx', false],
        ['libs/grid/rendering/src/theme/themeSource.tsx', false],
      ] as const)
        expect(
          isAllowed({ from, to: { layer: 'grid', path }, typeOnly }),
          path,
        ).toBe(allowed)
    }
  })
  it('доступ к справочникам относится к API ядра для плагинов', () => {
    expect(
      CORE_PLUGIN_API['libs/grid/engine/src/values/lookup.ts'],
    ).toBeTruthy()
    expect(CORE_PLUGIN_ONLY).not.toHaveProperty([
      'libs/grid/engine/src/values/lookup.ts',
    ])
  })
  it('обязательна заполненная строка слоя в шапке', () => {
    const layer = '- **Слой:** L4, UI Kit'
    expect(hasLayerHeader('# ADR\r\n\r\n' + layer + '\r\n## Решение')).toBe(
      true,
    )
    expect(hasLayerHeader('# ADR\n## Решение\n' + layer)).toBe(false)
    expect(hasLayerHeader('# ADR\n- **Слой:**  \nТекст')).toBe(false)
    expect(hasLayerHeader('# ADR\n- Слой — L4')).toBe(false)
  })
  it('GRIDOWN1: плагины видят только входы иконок и подсказок, UI их не видит', () => {
    const plugin = {
      layer: 'plugins',
      path: 'libs/plugins/features/row-expanding/src/ExpandButton.tsx',
    } as const
    const ui = {
      layer: 'ui',
      path: 'libs/ui/icon-button/src/IconButton.tsx',
    } as const
    for (const [path, allowed] of [
      ['libs/grid/rendering/src/icons/index.ts', true],
      ['libs/grid/rendering/src/tooltip/rowHint.ts', true],
      ['libs/grid/rendering/src/icons/SvgIcon.tsx', false],
      ['libs/grid/rendering/src/composition/DataGrid.tsx', false],
    ] as const) {
      const to = { layer: 'grid', path } as const
      expect(isAllowed({ from: plugin, to, typeOnly: false })).toBe(allowed)
      expect(isAllowed({ from: ui, to, typeOnly: true })).toBe(false)
    }
  })
  it('GTH1: плагины движения получают только расчёт времени, UI не импортирует тему таблицы', () => {
    for (const [layer, path, allowed] of [
      [
        'shared',
        'libs/plugins/tree-lines/src/controls/TreeLinesLayer.tsx',
        true,
      ],
      [
        'plugins',
        'libs/plugins/features/row-dragging/src/useSlotGlide.ts',
        true,
      ],
      ['plugins', 'libs/plugins/features/row-pinning-model/src/index.ts', true],
      [
        'plugins',
        'libs/plugins/features/row-expanding/src/ExpandButton.tsx',
        false,
      ],
      ['ui', 'libs/ui/theme/src/portalTheme.ts', false],
    ] as const) {
      for (const file of ['index.ts', 'types.ts', 'themeSource.tsx']) {
        const to = { layer: 'grid', path: 'lib/grid/theme/' + file } as const
        expect(
          isAllowed({
            from: { layer, path },
            to,
            typeOnly: file === 'types.ts',
          }),
          path + ' → ' + file,
        ).toBe(false)
      }
      expect(
        isAllowed({
          from: { layer, path },
          to: {
            layer: 'core',
            path: 'libs/grid/engine/src/rows/rowMotionTiming.ts',
          },
          typeOnly: false,
        }),
      ).toBe(allowed)
    }
  })
  it('LB1: ребро в запрещённый слой (и импорт только типов) — только из базы с причиной; запись базы без ребра роняет страж', () => {
    expectBaseline(layerViolations(), LAYER_EDGES)
  })

  it('LB2: модуль ядра, который импортируют только плагины или shared/, — только из базы долга или перечня «API ядра для плагинов» с причиной; модуль в обоих перечнях роняет страж', () => {
    expectBaseline(corePluginOnlyModules(), {
      ...CORE_PLUGIN_ONLY,
      ...CORE_PLUGIN_API,
    })
    expect(
      Object.keys(CORE_PLUGIN_ONLY).filter(path => path in CORE_PLUGIN_API),
    ).toEqual([])
  })

  it(
    'LB5: собственный ключ опций плагина читают только он и его цепочка entry.model; чтение в ядре, гриде и чужом плагине — только из базы',
    () => {
      expectBaseline(foreignOptionReads(), FOREIGN_OPTION_READS)
    },
    TYPES_TIMEOUT,
  )

  it('LB7: библиотека не дополняет ColumnMeta, кроме базы с причиной', () => {
    expectBaseline(columnMetaAugmentations(), COLUMN_META_AUGMENTATIONS)
  })

  it('LB9: приведений ….options к any, unknown as и литералу не больше и не меньше базы по модулю', () => {
    expect(optionCasts()).toEqual(
      Object.fromEntries(
        Object.entries(OPTION_CASTS).map(([path, { count }]) => [path, count]),
      ),
    )
    expect(
      Object.entries(OPTION_CASTS)
        .filter(([, { reason }]) => reason.length < 10)
        .map(([path]) => path),
    ).toEqual([])
  })

  it('LB10: ADR с номером больше 0163 несёт в шапке строку «Слой»', () => {
    expect(adrsWithoutLayer(163)).toEqual([])
  })
})
