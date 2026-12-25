/**
 * Инвентарь ролей (DCMP29, docs/architecture/component-overrides.md): у каждого публичного компонента `/ui` есть строка в
 * таблице «Инвентарь ролей и виджетов» — его публичная точка кастомизации и этап.
 * Запуск: npx vitest run --config vitest.node.config.ts uiInventory
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { uiValues } from './uiEntry'
import { describe, expect, it } from 'vitest'

const ROOT = join(__dirname, '..', '..')
const INVENTORY = join(ROOT, 'docs', 'architecture', 'component-overrides.md')

export const uiComponentExports = (source: string) =>
  uiValues(source)
    .filter(name => /^[A-Z]/.test(name))
    .sort()

/** Имена из первой колонки таблицы инвентаря. */
export const inventoryNames = (text: string): Set<string> => {
  const lines = text.split(/\r?\n/)
  const start = lines.findIndex(line =>
    line.startsWith('| Примитив или виджет'),
  )
  const names = new Set<string>()
  for (const line of lines.slice(start + 2)) {
    if (!line.startsWith('|')) break
    const first = line.split('|')[1] ?? ''
    for (const word of first.match(/\b[A-Z][A-Za-z]+\b/g) ?? []) names.add(word)
  }
  return names
}

describe('Инвентарь ролей', () => {
  it('DCMP29: каждый публичный компонент /ui есть в первой колонке инвентаря; экспорт без строки и тип-экспорт различаются', () => {
    const probe = uiComponentExports(
      "export { Alpha, type AlphaProps, helper } from './a'\nexport type { Beta } from './b'",
    )
    expect(probe).toEqual(['Alpha'])
    expect([
      ...inventoryNames(
        '| Примитив или виджет | Владелец |\n| --- | --- |\n| Alpha; выбор | ui |\n\nGamma',
      ),
    ]).toEqual(['Alpha'])

    const inventory = inventoryNames(readFileSync(INVENTORY, 'utf8'))
    const exported = uiComponentExports(
      readFileSync(join(ROOT, 'packages', 'ui', 'src', 'uiKit.ts'), 'utf8'),
    )
    expect(exported.length).toBeGreaterThan(10)
    expect(exported.filter(name => !inventory.has(name))).toEqual([])
  })
})
