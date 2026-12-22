import { readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { expect, test } from 'vitest'
import ts from 'typescript'

function adapterImports() {
  const imports: Record<string, string[]> = {}
  const root = process.cwd()
  for (const file of readdirSync(join(root, 'libs'), {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!file.isFile() || !/\.(?:[cm]?[jt]sx?|css)$/.test(file.name)) continue
    const path = join(file.parentPath, file.name)
    const source = readFileSync(path, 'utf8')
    if (
      !/@maskito|libphonenumber-js|intl-tel-input|country-flag-icons/.test(
        source,
      )
    )
      continue
    const packages = ts
      .preProcessFile(source, true, true)
      .importedFiles.map(dep => dep.fileName)
      .filter(name =>
        /^(?:@maskito|libphonenumber-js|intl-tel-input|country-flag-icons)(?:\/|$)/.test(
          name,
        ),
      )
    // Vite glob paths and CSS URLs are not import declarations.
    if (/['"`/(]country-flag-icons\//.test(source))
      packages.push('country-flag-icons')
    if (packages.length)
      imports[relative(root, path).replaceAll('\\', '/')] = [
        ...new Set(packages),
      ].sort()
  }
  return imports
}

const imports = adapterImports()

function importsMatching(match: (name: string) => boolean) {
  const result: Record<string, string[]> = {}
  for (const [file, deps] of Object.entries(imports)) {
    const matches = deps.filter(match)
    if (matches.length) result[file] = matches
  }
  return result
}

test('NUMF15: Maskito imports stay within their respective adapters', () => {
  expect(importsMatching(name => name.startsWith('@maskito/'))).toEqual({
    'libs/ui/field/src/phone/phoneAdapter.ts': [
      '@maskito/core',
      '@maskito/phone',
    ],
    'libs/ui/numeric-field/src/useNumericMask.ts': [
      '@maskito/core',
      '@maskito/kit',
      '@maskito/react',
    ],
  })
})

test('PHF11: phone data, metadata and SVG paths stay in their adapters', () => {
  expect(importsMatching(name => !name.startsWith('@maskito/'))).toEqual({
    'libs/ui/field/src/phone/phoneAdapter.ts': [
      'intl-tel-input/data',
      'libphonenumber-js/min',
      'libphonenumber-js/min/metadata',
    ],
    'libs/ui/field/src/phone/countryFlagLoader.ts': ['country-flag-icons'],
  })
})

test('NUMF26: публичные объявления и вход /ui независимы от Maskito', () => {
  for (const file of [
    'packages/ui/src/index.ts',
    'packages/ui/src/uiKit.ts',
    'libs/ui/numeric-field/src/NumberField.tsx',
    'libs/ui/numeric-field/src/numericLimits.ts',
  ]) {
    expect(readFileSync(file, 'utf8')).not.toMatch(/@maskito|MaskitoOptions/)
  }
  expect(readFileSync('packages/ui/src/uiKit.ts', 'utf8')).toMatch(
    /NumberFieldProps/,
  )
  expect(readFileSync('packages/ui/src/uiKit.ts', 'utf8')).toMatch(
    /DecimalFieldProps/,
  )
})
