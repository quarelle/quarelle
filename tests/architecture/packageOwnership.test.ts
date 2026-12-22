import { describe, expect, it } from 'vitest'
import {
  deliveryTags,
  forbiddenImports,
  packageNames,
} from '../../tools/workspace/workspacePackages'
import {
  allowsEntry,
  allowsExternal,
  allowsSource,
  allowsArtifact,
} from '../../tools/workspace/packageOwnership'
const shared = 'plugins-runtime'
const primitives = 'core-runtime'
describe('Границы внутренних пакетов', () => {
  it('GRIDOWN2: оба runtime исключают модули таблицы и прежние пути в UI', () => {
    for (const name of [primitives, shared]) {
      for (const file of [
        'grid/rendering/src/icons/SvgIcon.js',
        'grid/rendering/src/tooltip/rowHint.js',
        'lib/ui/icons/SvgIcon.js',
        'lib/ui/IconButton/rowHint.js',
      ]) {
        expect(allowsArtifact(name, file), file).toBe(false)
      }
    }
  })
  it('FRT1: адаптер полей и реестр формы принадлежат только plugins-runtime', () => {
    for (const name of [primitives, shared]) {
      const owns = name === shared
      expect(allowsEntry(name, 'baseFields.ts')).toBe(owns)
      expect(
        allowsExternal(name, 'baseFields.ts', '@base-ui/react/select'),
      ).toBe(owns)
      expect(allowsArtifact(name, 'ui/form/src/validation.js')).toBe(owns)
      expect(
        allowsSource(
          name,
          name === shared ? 'index.ts' : 'support.ts',
          'libs/ui/form/src/validation',
        ),
      ).toBe(owns)
    }
    const path = 'node_modules/@base-ui/react/select/root.js'
    expect(allowsArtifact(shared, path)).toBe(false)
    expect(allowsArtifact(shared, path, new Set([path]))).toBe(true)
    expect(allowsArtifact(shared, path, new Set(['baseFields.js']))).toBe(false)
  })
  it('RTBOUND1: поставка и видимость однозначны для пяти проектов', () => {
    expect(packageNames.map(deliveryTags)).toEqual([
      ['delivery:core-runtime', 'visibility:internal'],
      ['delivery:plugins-runtime', 'visibility:internal'],
      ['delivery:core', 'visibility:public'],
      ['delivery:plugins', 'visibility:public'],
      ['delivery:ui', 'visibility:public'],
    ])
    for (const name of ['core-runtime', 'plugins-runtime'] as const) {
      for (const target of ['core', 'plugins', 'ui'])
        expect('@quarelle/' + target).toMatch(
          new RegExp(forbiddenImports(name)),
        )
    }
  })
  it('RTBOUND2: разрешены только объявленные направления импортов', () => {
    const core = new RegExp(forbiddenImports('core'))
    expect('@quarelle/plugins-runtime').toMatch(core)
    expect('@quarelle/plugins-runtime/internal/runtime').toMatch(core)
    expect('@quarelle/core-runtime-extra').toMatch(core)
    expect('../../core-runtime/src/index').toMatch(core)
    expect('../../packages/plugins/src').toMatch(core)
    expect('@quarelle/core-runtime/internal').not.toMatch(core)
    expect('./gridCore').not.toMatch(core)
    expect('@quarelle/core/extensions').not.toMatch(
      new RegExp(forbiddenImports('plugins')),
    )
  })
  it('PKGOWN1: каждый вход и его зависимости имеют явное назначение', () => {
    expect(allowsEntry(shared, 'common.ts')).toBe(false)
    expect(allowsEntry(primitives, 'helpers/index.ts')).toBe(false)
    expect(
      allowsSource(shared, 'index.ts', 'libs/ui/calendar/src/Calendar'),
    ).toBe(true)
    expect(allowsSource(shared, 'index.ts', 'libs/ui/calendar/src/Gantt')).toBe(
      false,
    )
    expect(
      allowsSource(primitives, 'support.ts', 'libs/ui/calendar/src/Calendar'),
    ).toBe(false)
    expect(
      allowsSource(shared, 'index.ts', 'libs/runtime/numbers/src/decimal'),
    ).toBe(false)
    expect(
      allowsSource(
        primitives,
        'support.ts',
        'libs/runtime/numbers/src/decimal',
      ),
    ).toBe(true)
    expect(
      allowsSource(shared, 'index.ts', 'libs/runtime/numbers/src/measure'),
    ).toBe(true)
    expect(
      allowsSource(shared, 'index.ts', 'libs/runtime/react/src/newHelper'),
    ).toBe(false)
    expect(
      allowsSource(
        primitives,
        'support.ts',
        'libs/runtime/virtualization/src/tanstack-virtual/react-virtual',
      ),
    ).toBe(false)
    expect(
      allowsSource(
        primitives,
        'virtualizer.ts',
        'libs/runtime/virtualization/src/tanstack-virtual/react-virtual',
      ),
    ).toBe(true)
    expect(
      allowsExternal(primitives, 'base.ts', '@base-ui/react/popover'),
    ).toBe(true)
    expect(allowsExternal(primitives, 'base.ts', '@base-ui/react/menu')).toBe(
      false,
    )
    expect(
      allowsExternal(primitives, 'baseMenu.ts', '@base-ui/react/menu'),
    ).toBe(true)
    expect(
      allowsExternal(primitives, 'baseMenu.ts', '@base-ui/react/popover'),
    ).toBe(false)
    expect(allowsExternal(primitives, 'base.ts', '@base-ui/react/dialog')).toBe(
      false,
    )
    expect(allowsExternal(shared, 'index.ts', 'clsx')).toBe(false)
  })
  it('PKGOWN2: проверка архивов различает реализации, стили и транзитивные зависимости', () => {
    expect(allowsArtifact(shared, 'ui/checkbox/src/Checkbox.js')).toBe(true)
    expect(allowsArtifact(primitives, 'ui/checkbox/src/Checkbox.js')).toBe(
      false,
    )
    expect(
      allowsArtifact(primitives, 'ui/checkbox/src/Checkbox.scoped.css'),
    ).toBe(true)
    expect(allowsArtifact(shared, 'ui/checkbox/src/Checkbox.scoped.css')).toBe(
      false,
    )
    expect(allowsArtifact(shared, 'ui/calendar/src/Timeline.js')).toBe(false)
    expect(
      allowsArtifact(shared, 'ui/calendar/src/Timeline.module.css.js'),
    ).toBe(false)
    expect(allowsArtifact(shared, 'lib/util/index.js')).toBe(false)
    expect(allowsArtifact(primitives, 'grid/rendering/src/body/Body.js')).toBe(
      false,
    )
    expect(
      allowsArtifact(
        shared,
        'node_modules/.pnpm/date-fns@4/node_modules/date-fns/format.js',
      ),
    ).toBe(true)
    expect(allowsArtifact(primitives, 'node_modules/date-fns/format.js')).toBe(
      false,
    )
    expect(
      allowsArtifact(
        shared,
        'node_modules/.pnpm/x/node_modules/@unknown/package/index.js',
      ),
    ).toBe(false)
  })
})
