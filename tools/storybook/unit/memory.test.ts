/**
 * Память вне браузера (ADR 0092): страж кэшей уровня модуля (LK10) и прогон набора
 * утечек на прод-сборке (LK14).
 * Запуск: npx vitest run --config vitest.node.config.ts
 */
import { readFileSync, readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

import { describe, expect, it } from 'vitest'

import perfConfig from '../../../vitest.perf.config'

const ROOT = join(__dirname, '..', '..', '..')
const LIB = join(ROOT, 'libs')

/**
 * Сильные `Map`/`Set` уровня модуля, рост которых ограничен, — с причиной. Кэш по
 * объекту таблицы, данных или колонок — только `WeakMap`/`WeakSet`.
 */
const BOUNDED: Record<string, string> = {
  'plugins/value-format/src/numericUnit.ts:labels':
    'FIFO cache of at most 64 unit labels',
  'plugins/value-format/src/numericUnit.ts:symbols':
    'FIFO cache of at most 64 currency symbols',
  'ui/field/src/phone/phoneAdapter.ts:plans':
    'Fixed country metadata at module initialization',
  'ui/tag/src/Tag.tsx:noClipping': 'Empty set used as an immutable fallback',
  'grid/engine/src/columns/autosize.ts:EMPTY':
    'пустой набор измеряемых колонок, не растёт',
  'grid/engine/src/columns/headSizes.ts:EMPTY':
    'пустой набор колонок шапки по содержимому, не растёт',
  'plugins/features/text-wrap/src/measure.ts:deferred':
    'наблюдение ячеек, смонтированных в колбэке наблюдателя: очищается следующим кадром',
  'grid/engine/src/input/inputModality.ts:MODIFIER_KEYS':
    'константный набор клавиш',
  'grid/engine/src/input/inputModality.ts:listeners':
    'подписчики раскладки смонтированных заголовков: удаляются при размонтировании',
  'grid/engine/src/navigation/keyboardNavigation/actions.ts:ACTION_KEYS':
    'константный набор клавиш',
  'plugins/popup/src/useMenuLeave.ts:LEAVING': 'константный набор причин',
  'plugins/features/column-filtering/src/describeFilter.ts:DATE_OPERATORS':
    'константный набор операторов',
  'plugins/features/column-filtering/src/describeFilter.ts:OPTION_OPERATORS':
    'константный набор операторов',
  'runtime/diagnostics/src/logger.ts:emitted':
    'тексты выданных предупреждений: их набор конечен — по одному на место в коде',
  'grid/engine/src/values/dataTypeFormat.ts:partsFormatters':
    'форматтер частей даты на пояс: поясов конечное число',
  'grid/engine/src/values/dataTypes.ts:BUILT_IN':
    'константный набор встроенных типов',
  'grid/engine/src/values/dataTypeFormat.ts:DATE_BASES':
    'константный набор типов дат',
  'runtime/numbers/src/parseNumber.ts:separators':
    'знаки чисел на язык: языков конечное число',
  'plugins/features/cell-editing/src/columnDataType.ts:dateOrders':
    'порядок частей даты на язык: языков конечное число',
  'plugins/features/column-sorting-model/src/typedSort.ts:collators':
    'сравнение текста на язык: языков конечное число',
  'plugins/value-format/src/wallTime.ts:formatters':
    'форматтер на часовой пояс: поясов конечное число',
  'grid/labels/src/labelTemplates.ts:numberFormats':
    'форматтер чисел на язык: языков конечное число',
  'grid/labels/src/labelTemplates.ts:listFormats':
    'форматтер списков на язык: языков конечное число',
  'grid/labels/src/labelTemplates.ts:pluralRules':
    'правила форм слова на язык: языков конечное число',
}

const MODULE_COLLECTION =
  /^(?:export )?(?:const|let|var) (\w+)(?::[^=]+)? = new (WeakMap|WeakSet|Map|Set)\b/gm

const sources = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      return entry.name === '__tests__' || entry.name === 'stories'
        ? []
        : sources(path)
    }
    return /\.tsx?$/.test(entry.name) && !/\.d\.ts$/.test(entry.name)
      ? [path]
      : []
  })

const strongCollections = () =>
  sources(LIB).flatMap(path => {
    const file = relative(LIB, path).split(sep).join('/')
    return [...readFileSync(path, 'utf8').matchAll(MODULE_COLLECTION)]
      .filter(match => match[2] === 'Map' || match[2] === 'Set')
      .map(match => `${file}:${match[1]}`)
  })

describe('Память', () => {
  it('LK10: каждая Map/Set уровня модуля в libs — WeakMap/WeakSet или записана в список ограниченных с причиной', () => {
    const found = strongCollections()
    // Страж видит коллекции уровня модуля — иначе он ничего не проверяет.
    expect(found).toContain('plugins/value-format/src/wallTime.ts:formatters')
    expect(found.filter(key => !(key in BOUNDED))).toEqual([])
    // Список только сокращается: запись без коллекции в коде — устаревшая.
    expect(Object.keys(BOUNDED).filter(key => !found.includes(key))).toEqual([])
    for (const reason of Object.values(BOUNDED)) {
      expect(reason.trim().length).toBeGreaterThan(10)
    }
  })

  it('LK14: набор memory/ идёт и на прод-сборке React — проект memory-prod в vitest.perf.config.ts', () => {
    const config = perfConfig as {
      mode?: string
      test: {
        projects: { test: { name?: string; include?: string[] } }[]
      }
    }
    expect(config.mode).toBe('production')
    const project = config.test.projects.find(
      item => item.test.name === 'memory-prod',
    )
    expect(project?.test.include).toEqual([
      'apps/storybook-grid/stories/__tests__/memory/**/*.test.tsx',
    ])
  })
})
