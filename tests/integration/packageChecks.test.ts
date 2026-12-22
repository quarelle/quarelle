/**
 * Пакет глазами потребителя (ADR 0091, EV7–EV9; ADR 0182, AN20): фикстуры `check:package`, декларации
 * для node16 и `require`, директива `'use client'` во входах. Сам архив проверяет
 * `npm run check:package` после сборки.
 * Запуск: npx vitest run --config vitest.node.config.ts
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import { withExtensions } from '../../tools/build/declarations'
import {
  FIXTURES,
  missingUseClient,
  ownTypeErrors,
} from '../../tools/testing/packageChecks'

const dirs: string[] = []
const tempDir = () => {
  const dir = mkdtempSync(join(tmpdir(), 'quarelle-package-test-'))
  dirs.push(dir)
  return dir
}
afterEach(() => {
  for (const dir of dirs.splice(0))
    rmSync(dir, { recursive: true, force: true })
})

describe('Пакет глазами потребителя', () => {
  it('EV7: фикстуры check:package — ESM на Vite со строгим TS и автоматическим CSS, Node16 и nodenext, require и import в Node, типы с @types/react@18; tsc падает на своих ошибках, а не на чужих', () => {
    const react19 = FIXTURES.find(fixture => fixture.name === 'react19')!
    const react18 = FIXTURES.find(fixture => fixture.name === 'react18')!
    const commands = react19.commands.map(command => command.join(' '))

    expect(react19.files['main.tsx']).not.toContain(
      "import '@quarelle/core/style.css'",
    )
    expect(JSON.parse(react19.files['tsconfig.json']!)).toMatchObject({
      compilerOptions: { strict: true, moduleResolution: 'bundler' },
    })
    expect(JSON.parse(react19.files['tsconfig.node16.json']!)).toMatchObject({
      compilerOptions: { moduleResolution: 'node16' },
      include: ['esm.mts'],
    })
    expect(JSON.parse(react19.files['tsconfig.nodenext.json']!)).toMatchObject({
      compilerOptions: { moduleResolution: 'nodenext' },
      include: ['cjs.cts'],
    })
    expect(commands).toEqual([
      'node tsc.mjs tsconfig.json',
      'node tsc.mjs tsconfig.node16.json',
      'node tsc.mjs tsconfig.nodenext.json',
      'npx vite build --logLevel error',
      'node check-css.mjs',
      'node runtime-esm.mjs',
      'node runtime-cjs.cjs',
    ])
    expect(react18.dependencies['@types/react']).toBe('^18')
    expect(react18.commands.map(command => command.join(' '))).toEqual([
      'node tsc.mjs tsconfig.json',
      'node runtime-esm.mjs',
      'node runtime-cjs.cjs',
    ])
    // Код потребителя без приведений: таблица из useCreateTable идёт в DataGrid как есть.
    expect(react19.files['app.tsx']).toContain('<DataGrid table={table}')
    expect(react19.files['app.tsx']).not.toContain('as never')

    const output = [
      "app.tsx(3,1): error TS2322: Type 'number' is not assignable.",
      "node_modules/@dnd-kit/core/dist/a.d.ts(9,1): error TS2503: Cannot find namespace 'JSX'.",
      'node_modules/@quarelle/core/dist/index.d.ts(1,1): error TS2307: Cannot find module.',
      'Found 3 errors.',
    ].join('\n')
    expect(ownTypeErrors(output)).toEqual([
      "app.tsx(3,1): error TS2322: Type 'number' is not assignable.",
      'node_modules/@quarelle/core/dist/index.d.ts(1,1): error TS2307: Cannot find module.',
    ])
  })

  it('Раскрывает импорты текущей и родительской папок для ESM', () => {
    const src = tempDir()
    const child = join(src, 'child')
    mkdirSync(child)
    writeFileSync(join(src, 'index.ts'), '')
    writeFileSync(join(child, 'index.ts'), '')
    const esm = withExtensions(
      "export type T = import('.').A | import('..').B",
      child,
    )
    expect(esm).toBe(
      "export type T = import('./index.js').A | import('../index.js').B",
    )
  })

  it('AN20: относительный путь declare module получает расширение .js только внутри пакета', () => {
    const src = tempDir()
    writeFileSync(join(src, 'pluginLabels.ts'), '')
    expect(
      withExtensions(
        "declare module './pluginLabels' {}\ndeclare module '@tanstack/react-table' {}",
        src,
      ),
    ).toBe(
      "declare module './pluginLabels.js' {}\ndeclare module '@tanstack/react-table' {}",
    )
  })

  it('EV8: декларации для node16 — относительные импорты с .js или /index.js', () => {
    const src = tempDir()
    mkdirSync(join(src, 'lib', 'core'), { recursive: true })
    writeFileSync(join(src, 'lib', 'core', 'table.ts'), '')
    writeFileSync(join(src, 'lib', 'core', 'index.ts'), '')
    const declaration = [
      "export { a } from './lib/core/table';",
      "export type { B } from './lib/core';",
      "export * from './styles.css';",
      "export * from './already.js';",
      "export { c } from '@tanstack/react-table';",
      "type T = import('./lib/core/table').T;",
    ].join('\n')

    const node16 = withExtensions(declaration, src)
    expect(node16.split('\n')).toEqual([
      "export { a } from './lib/core/table.js';",
      "export type { B } from './lib/core/index.js';",
      "export * from './styles.css';",
      "export * from './already.js';",
      "export { c } from '@tanstack/react-table';",
      "type T = import('./lib/core/table.js').T;",
    ])
  })

  it('EV9: каждый пакет открывается через index.js с директивой use client', () => {
    const dist = tempDir()
    expect(missingUseClient(dist)).toEqual(['index.js'])
    writeFileSync(join(dist, 'index.js'), 'export {}')
    expect(missingUseClient(dist)).toEqual(['index.js'])
    writeFileSync(join(dist, 'index.js'), '"use client";export {}')
    expect(missingUseClient(dist)).toEqual([])
  })
})
