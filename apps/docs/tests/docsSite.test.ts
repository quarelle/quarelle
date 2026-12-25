import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'

import ts from 'typescript'
import { describe, expect, it } from 'vitest'

import { storyUrl, storyCatalog } from '../src/lib/storybook'
import { publicStoryIds } from '../../../tools/docs/storyIds'
import { cssVariables, iconKeys, labelKeys } from '../src/lib/reference'
import { translationStatus } from '../src/lib/translation'

// Сайт проверяется собственной целью Nx. Тесты библиотеки его не загружают.

const ROOT = resolve(__dirname, '../../..')
const WEBSITE = join(ROOT, 'apps/docs')
const DOCS = join(WEBSITE, 'src/content/docs')
const read = (...path: string[]) => readFileSync(join(ROOT, ...path), 'utf8')

const SITE_PACKAGES = [
  'astro',
  '@astrojs/starlight',
  'starlight-typedoc',
  'typedoc',
  'typedoc-plugin-markdown',
]

/** Страницы сайта без сгенерированного справочника: путь от `docs/` и текст. */
const pages = (dir = DOCS): { id: string; text: string }[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return entry.name === 'api' ? [] : pages(path)
    return /\.mdx?$/.test(entry.name)
      ? [
          {
            id: relative(DOCS, path).split(sep).join('/'),
            text: readFileSync(path, 'utf8'),
          },
        ]
      : []
  })

const frontmatter = (text: string) =>
  text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? ''

const revisionOf = (text: string) => {
  const match = frontmatter(text).match(/^revision: (\d+)$/m)
  return match ? Number(match[1]) : undefined
}

describe('Docs site', () => {
  it('DC1: сайт — Starlight в apps/docs/ со своим package.json и base /; корень не зависит от пакетов сайта, сборка и тесты библиотеки сайт не трогают', () => {
    const site = JSON.parse(read('apps/docs/package.json'))
    for (const name of SITE_PACKAGES)
      expect(site.devDependencies, name).toHaveProperty(name)
    const root = JSON.parse(read('package.json'))
    for (const name of SITE_PACKAGES) {
      expect(root.dependencies ?? {}, name).not.toHaveProperty(name)
      expect(root.devDependencies ?? {}, name).not.toHaveProperty(name)
    }
    const config = read('apps/docs/astro.config.mjs')
    expect(config).toContain("from '@astrojs/starlight'")
    expect(config).toContain("SITE = 'https://quarelle.github.io'")
    expect(config).toContain("BASE = '/'")
    expect(config).toMatch(/base: BASE/)
    expect(read('vite.config.ts')).not.toMatch(/apps\/docs/)
    for (const file of readdirSync(ROOT).filter(name =>
      /^vitest\..*config\.ts$/.test(name),
    ))
      expect(read(file), file).not.toMatch(/apps\/docs/)
  })

  it('DC2: английская локаль в корне, русская в /ru/; у каждой русской страницы есть английская пара', () => {
    const config = read('apps/docs/astro.config.mjs')
    expect(config).toMatch(/root: \{ label: 'English', lang: 'en' \}/)
    expect(config).toMatch(/ru: \{ label: 'Русский', lang: 'ru' \}/)
    const ids = new Set(pages().map(page => page.id))
    const russian = [...ids].filter(id => id.startsWith('ru/'))
    expect(russian.length).toBeGreaterThan(0)
    for (const id of ids)
      if (!id.startsWith('ru/')) expect(ids.has('ru/' + id), id).toBe(true)
    for (const id of russian)
      expect(ids.has(id.slice('ru/'.length)), id).toBe(true)
  })

  it('DC3: у пары страниц revision; русская с меньшим показывает плашку «перевод устарел», с большим — роняет проверку', () => {
    expect(translationStatus(2, 2)).toBe('current')
    expect(translationStatus(3, 2)).toBe('outdated')
    expect(translationStatus(2, 3)).toBe('ahead')
    const banner = read('apps/docs/src/components/Banner.astro')
    expect(banner).toContain("=== 'outdated'")
    expect(read('apps/docs/astro.config.mjs')).toContain(
      "Banner: './src/components/Banner.astro'",
    )
    const byId = new Map(pages().map(page => [page.id, page.text]))
    for (const [id, text] of byId) {
      if (!id.startsWith('ru/')) continue
      const english = byId.get(id.slice('ru/'.length))!
      const [en, ru] = [revisionOf(english), revisionOf(text)]
      expect(en, `${id}: revision английской`).toBeDefined()
      expect(ru, `${id}: revision русской`).toBeDefined()
      expect(translationStatus(en, ru), id).not.toBe('ahead')
    }
  })

  it('DC4: Guides показывает три тематические группы с локализованными страницами', () => {
    const sidebar = read('apps/docs/sidebar.mjs')
    const groups = [
      ...sidebar.matchAll(
        /^ {2}group\('([^']+)', '([^']+)', \[([\s\S]*?)^ {2}\]\),/gm,
      ),
    ].slice(1)
    expect(groups.map(m => [m[1], m[2]])).toEqual([
      ['Table fundamentals', 'Основы таблицы'],
      ['Working with data', 'Работа с данными'],
      ['Table display', 'Отображение таблицы'],
    ])
    for (const [, en, ru, entries] of groups) {
      for (const locale of ['', 'ru/']) {
        const index = read('apps/docs/src/content/docs', locale, 'guides.mdx')
        const section = index
          .split('## ' + (locale ? ru : en) + '\n')[1]
          ?.split('\n## ')[0]
        for (const [, slug] of entries.matchAll(/^ {4}'([^']+)',/gm)) {
          expect(section).toContain('](../' + slug + '/)')
          expect(existsSync(join(DOCS, locale, slug + '.mdx'))).toBe(true)
        }
      }
    }
    expect(read('apps/docs/astro.config.mjs')).toMatch(
      /sidebar: \{ label: API_LABEL/,
    )
  })

  it('DC7: справочник API генерируется из входов core, plugins и ui при сборке и не хранится в git; предупреждение TypeDoc роняет docs:build; ci.yml собирает сайт на каждый пуш', () => {
    const config = read('apps/docs/typedoc.config.mjs')
    const entries = config.match(/entryPoints:\s*\[([^\]]+)\]/)?.[1]
    expect(entries?.match(/[^'\s,]+/g)).toEqual([
      '../../packages/core/src/index.ts',
      '../../packages/plugins/src/index.ts',
      '../../packages/ui/src/index.ts',
    ])
    expect(read('.gitignore')).toContain('apps/docs/src/content/docs/api')
    const check = read('apps/docs/scripts/check-api.mjs')
    expect(check).toContain('treatWarningsAsErrors: true')
    expect(check).toMatch(/hasWarnings\(\)[\s\S]*process\.exit\(1\)/)
    const library = JSON.parse(read('package.json'))
    const website = JSON.parse(read('apps/docs/package.json'))
    expect(library.nx.targets.api).toBeUndefined()
    expect(website.nx.targets.api.options.command).toBe(
      'node apps/docs/scripts/check-api.mjs',
    )
    expect(website.nx.implicitDependencies).toContain(library.name)
    expect(website.nx.targets.build.dependsOn).toEqual(
      expect.arrayContaining(['api', 'test', 'typecheck']),
    )
    expect(website.scripts.build).toBe(
      'astro build && node scripts/check-links.mjs',
    )
    const ci = read('.github/workflows/ci.yml')
    expect(ci).toMatch(/push:\n\s+branches: \[master\]/)
    const docs = ci.slice(ci.indexOf('\n  docs:'))
    expect(docs).toContain('uses: ./.github/actions/setup')
    expect(docs).toContain('run: pnpm exec nx run @quarelle/workspace:ci-apps')
    expect(docs).not.toContain('assemble-pages')
    expect(docs).toContain('path: apps/docs/dist')
  })

  it('DC8: списки CSS-переменных, ключей localization и icons — из кода; имя, упомянутое на странице, существует в коде', () => {
    const tokens = cssVariables()
    const variables = new Set(tokens.map(token => token.name))
    expect(variables.size).toBe(tokens.length)
    expect(
      tokens.find(token => token.name === '--qrl-sys-accent'),
    ).toMatchObject({ owner: 'ui', varies: true })
    expect(
      tokens.find(token => token.name === '--qrl-comp-row-height'),
    ).toMatchObject({ owner: 'grid', numeric: false })
    expect(variables.has('--qrl-comp-body-height')).toBe(false)
    expect(variables.has('--qrl-ref-neutral-50')).toBe(false)
    const labels = new Set(labelKeys().map(entry => entry.key))
    const icons = new Set(iconKeys().map(entry => entry.key))
    expect(variables.has('--qrl-comp-accent')).toBe(true)
    expect(labels.has('table')).toBe(true)
    expect(labels.has('announceLoaded_one')).toBe(true)
    expect(labels.has('cellSelection.announceCopy_one')).toBe(true)
    expect(labels.has('pagination.rowsPerPage')).toBe(true)
    expect(icons.has('drag')).toBe(true)
    const owners = new Set(
      [...labels]
        .filter(key => key.includes('.'))
        .map(key => key.split('.')[0]),
    )
    for (const kind of ['css', 'labels', 'icons'])
      expect(
        pages().some(page =>
          page.text.includes(`<ReferenceTable kind="${kind}"`),
        ),
        kind,
      ).toBe(true)
    for (const { id, text } of pages()) {
      // `--qrl-comp-*` — шаблон имени, а не переменная.
      for (const [name, wildcard] of text.matchAll(/--qrl-[a-z0-9-]+(\*)?/g))
        if (!wildcard) expect(variables.has(name), `${id}: ${name}`).toBe(true)
      for (const [, key] of text.matchAll(/`icons\.(\w+)`/g))
        expect(icons.has(key), `${id}: icons.${key}`).toBe(true)
      for (const [, owner, key] of text.matchAll(/`(\w+)\.(\w+)`/g))
        if (owners.has(owner))
          expect(labels.has(`${owner}.${key}`), `${id}: ${owner}.${key}`).toBe(
            true,
          )
    }
  })

  it('DC9: код страниц из сниппетов сайта и примеров Orders проверяется TypeScript в обеих локалях', () => {
    const tsconfig = read('tsconfig.json')
    expect(tsconfig).not.toContain('apps/docs/')
    const config = JSON.parse(read('apps/docs/tsconfig.check.json'))
    expect(config.include).toEqual(
      expect.arrayContaining(['snippets', '../../examples']),
    )
    for (const name of ['core', 'plugins', 'ui'])
      expect(
        JSON.parse(tsconfig).compilerOptions.paths['@quarelle/' + name],
      ).toEqual(['./packages/' + name + '/src/index.ts'])
    let imports = 0
    for (const { id, text } of pages()) {
      expect(text, id).not.toMatch(/^```(tsx|ts|jsx)\b/m)
      for (const [, path] of text.matchAll(/from '([^']+)\?raw'/g)) {
        imports++
        const file = resolve(DOCS, id, '..', path)
        expect(
          relative(ROOT, file).split(sep).join('/'),
          `${id}: ${path}`,
        ).toMatch(
          /^(apps\/docs\/snippets\/|examples\/storybook\/shared\/demos\/material-combobox\.tsx$|examples\/orders\/first-(orders\.ts|table\.tsx)$)/,
        )
        expect(existsSync(file), `${id}: ${path}`).toBe(true)
      }
    }
    expect(imports).toBeGreaterThan(0)
  })

  it('Quick Start and Grid Storybook use the same OrdersTable', () => {
    const story = read(
      'apps/storybook-grid/stories/DataGrid.Orders.stories.tsx',
    )
    expect(story).toContain(
      "import { OrdersTable } from '../../../examples/orders/first-table'",
    )
    expect(story).toContain('<OrdersTable')
    for (const locale of ['', 'ru/']) {
      const base = locale + 'getting-started/'
      const quickStart = read(
        'apps/docs/src/content/docs',
        base + 'quick-start.mdx',
      )
      expect(quickStart).toContain('examples/orders/first-table.tsx?raw')
      expect(quickStart).toContain('examples/orders/first-orders.ts?raw')
      expect(quickStart).toContain('tessera-datagrid-orders--orders-playground')
      const installation = read(
        'apps/docs/src/content/docs',
        base + 'installation.mdx',
      )
      for (const name of ['core', 'plugins', 'core-runtime', 'plugins-runtime'])
        expect(installation).toContain(`pnpm --dir packages/${name} pack `)
    }
  })

  it('DC11: Pages содержит только сайт, ссылки открывают master в Chromatic или локальный Storybook', () => {
    const targets = JSON.parse(read('apps/docs/package.json')).nx.targets
    expect(targets.pages).toBeUndefined()
    expect(targets.build.dependsOn).toEqual(['api', 'typecheck', 'test'])
    expect(JSON.parse(read('package.json')).scripts['docs:build']).toBe(
      'nx run @quarelle/docs:build',
    )
    const ids = {
      grid: publicStoryIds(ROOT, 'grid'),
      ui: publicStoryIds(ROOT, 'ui'),
    }
    const local = new URL('http://127.0.0.1:4321/ru/')
    for (const [story, project, port] of [
      [
        'tessera-datagrid-playground--data-grid-playground',
        '6ace36e34624f121dc46dd4d',
        6006,
      ],
      ['tessera-ui-bubble--bubble-tones', '6b296be40c05abc2976fa78d', 6007],
    ] as const) {
      expect(storyUrl(story)).toBe(
        `https://master--${project}.chromatic.com/?path=/story/${story}`,
      )
      expect(storyUrl(story, local)).toBe(
        `http://127.0.0.1:${port}/?path=/story/${story}`,
      )
    }
    let links = 0
    for (const { id, text } of pages())
      for (const [, story] of text.matchAll(/<StoryLink\s+id="([^"]+)"/g)) {
        links++
        expect(ids[storyCatalog(story)].has(story), `${id}: ${story}`).toBe(
          true,
        )
      }
    expect(links).toBeGreaterThan(0)
  })

  it('DC12: release.yml после гейта публикует только сайт в GitHub Pages; есть ручной запуск; на сайте видна версия из package.json', () => {
    const release = read('.github/workflows/release.yml')
    const job = release.slice(release.indexOf('\n  docs:'))
    expect(job).toContain('needs: [barrier, prerelease]')
    expect(job).toContain('uses: ./.github/workflows/docs.yml')
    const docs = read('.github/workflows/docs.yml')
    expect(docs).toMatch(/^ {2}workflow_dispatch:/m)
    expect(docs).toMatch(/^ {2}workflow_call:/m)
    expect(docs).toContain('run: pnpm run docs:build\n')
    expect(docs).toContain('path: apps/docs/dist')
    expect(docs).toContain('external_repository: quarelle/quarelle.github.io')
    expect(docs).toContain('deploy_key: ${{ secrets.DOCS_PAGES_DEPLOY_KEY }}')
    expect(docs).toContain('publish_branch: gh-pages')
    expect(job).toContain("vars.DOCS_PAGES_ENABLED == 'true'")
    const sidebar = read('apps/docs/src/components/Sidebar.astro')
    expect(sidebar).toContain("import pkg from '../../../../package.json'")
    expect(sidebar).toContain('v{pkg.version}')
  })

  it('DC14: README.md — английская витрина со ссылками на сайт и Storybook, README.ru.md — она же на русском; руководства в README нет', () => {
    const english = read('README.md')
    const russian = read('README.ru.md')
    const stories = publicStoryIds(ROOT, 'grid')
    for (const [text, name] of [
      [english, 'README.md'],
      [russian, 'README.ru.md'],
    ]) {
      expect(text, name).toContain(
        'npm install @quarelle/core @quarelle/plugins',
      )
      expect(text, name).toMatch(/```tsx\n[\s\S]*useCreateTable[\s\S]*```/)
      expect(text, name).toMatch(/storybook|chromatic\.com/i)
      const images = [...text.matchAll(/\b(?:src|srcset)="([^"]+)"/g)]
      expect(images.length, name).toBeGreaterThan(0)
      for (const [, file] of images) expect(read(file), file).toContain('<svg')
      for (const [, story] of text.matchAll(/\?path=\/story\/([\w-]+)/g))
        expect(stories.has(story), `${name}: ${story}`).toBe(true)
      expect(text.split('\n').length, name).toBeLessThan(120)
      expect(text.trimEnd(), name).toMatch(
        /brand\/mark\/[^>]+>\s*<\/picture>\s*<\/p>$/,
      )
    }
    expect(english.split('## Other languages')[0]).not.toMatch(/[А-Яа-яЁё]/)
    expect(russian).toMatch(/[А-Яа-яЁё]/)
    expect(english).toContain('](https://quarelle.github.io/)')
    expect(english.trimEnd()).toMatch(
      /## Other languages\s+\[Русский\]\(\.\/README\.ru\.md\)\s+<p align="center">/,
    )
    expect(russian).toContain('](https://quarelle.github.io/ru/)')
    expect(russian.trimEnd()).toMatch(
      /## Другие языки\s+\[English\]\(\.\/README\.md\)\s+<p align="center">/,
    )
  })

  it('DC15: JSDoc публичных деклараций core, plugins и ui и их членов — на английском; тип вне экспорта назван в intentionallyNotExported с причиной', () => {
    const entries = ['core', 'plugins', 'ui'].map(name =>
      join(ROOT, 'packages', name, 'src', 'index.ts'),
    )
    const configPath = join(ROOT, 'tsconfig.json')
    const config = ts.readConfigFile(configPath, ts.sys.readFile).config
    const { options } = ts.parseJsonConfigFileContent(config, ts.sys, ROOT)
    const program = ts.createProgram({
      rootNames: entries,
      options: { ...options, noEmit: true },
    })
    const checker = program.getTypeChecker()
    const russian: string[] = []
    const seen = new Set<ts.Symbol>()
    const docsOf = (node: ts.Node) =>
      ts
        .getJSDocCommentsAndTags(node)
        .filter(ts.isJSDoc)
        .map(doc => doc.getText())
    const visit = (symbol: ts.Symbol, path: string, depth: number) => {
      if (seen.has(symbol) || depth > 2) return
      seen.add(symbol)
      for (const declaration of symbol.declarations ?? []) {
        if (declaration.getSourceFile().fileName.includes('node_modules'))
          continue
        for (const doc of docsOf(declaration))
          if (/[А-Яа-яЁё]/.test(doc))
            russian.push(`${path}: ${doc.slice(0, 80)}`)
      }
      const type = checker.getDeclaredTypeOfSymbol(symbol)
      const members =
        symbol.flags & (ts.SymbolFlags.Interface | ts.SymbolFlags.TypeAlias)
          ? checker.getPropertiesOfType(type)
          : []
      for (const member of members)
        visit(member, `${path}.${member.name}`, depth + 1)
    }
    for (const entry of entries) {
      const module = checker.getSymbolAtLocation(program.getSourceFile(entry)!)!
      for (const exported of checker.getExportsOfModule(module)) {
        const symbol =
          exported.flags & ts.SymbolFlags.Alias
            ? checker.getAliasedSymbol(exported)
            : exported
        visit(symbol, exported.name, 0)
      }
    }
    expect(russian).toEqual([])

    const typedoc = read('apps/docs/typedoc.config.mjs')
    const internal = typedoc.slice(
      typedoc.indexOf('const INTERNAL = {'),
      typedoc.indexOf('\n}\n'),
    )
    const names = [...internal.matchAll(/^ {2}(\w+): '([^']+)',$/gm)]
    expect(names.length).toBeGreaterThan(0)
    for (const [, name, reason] of names)
      expect(reason.trim().length, name).toBeGreaterThan(0)
    expect(typedoc).toContain('intentionallyNotExported: Object.keys(INTERNAL)')
    expect(typedoc).toMatch(/notExported: true/)
  }, 120_000)

  it('DC17: ширина сайдбара — 256px', () => {
    expect(read('apps/docs/src/styles/custom.css')).toMatch(
      /--sl-sidebar-width: 16rem;/,
    )
  })

  it('DC18: группы сайдбара без подложки, текущая страница выделена', () => {
    const sidebar = read('apps/docs/src/components/Sidebar.astro')
    expect(sidebar).toContain('class="data-grid-theme qrl-docs-sidebar"')
    expect(sidebar).toContain('renderToStaticMarkup')
    expect(sidebar).toContain('SidebarCards')
    expect(sidebar).not.toContain('components/Sidebar.astro')
    expect(read('apps/docs/src/components/Header.astro')).toContain(
      '.qrl-docs-sidebar.data-grid-theme',
    )
    const cards = read('apps/docs/src/components/SidebarCards.tsx')
    expect(cards).toContain('<PopupGroup')
    expect(cards).toContain('<PopupItem')
    expect(cards).toContain('data-selected={entry.isCurrent || undefined}')
    expect(cards).toContain('sl-sidebar-restore')
    const css = read('apps/docs/src/styles/custom.css')
    const block = (selector: string) => {
      const start = css.indexOf(`${selector} {`)
      expect(start, selector).toBeGreaterThan(-1)
      return css.slice(start, css.indexOf('}', start))
    }
    const card = block('[data-sidebar-card]')
    expect(card).not.toContain('background')
    expect(card).toContain('padding: var(--qrl-comp-popup-padding)')
    const current = block('.qrl-docs-cards [data-sidebar-item][aria-current]')
    for (const token of [
      'background-color: var(--qrl-comp-segments-selected-bg)',
      'box-shadow: var(--qrl-comp-segments-selected-shadow)',
      'color: var(--qrl-comp-segments-selected-color)',
    ])
      expect(current, token).toContain(token)
    expect(block('.qrl-docs-cards')).toContain(
      'gap: calc(2 * var(--qrl-comp-popup-padding))',
    )
  })

  it('DC19: выбор версии — SelectTrigger ghost со значком; меню версии шириной кнопки; меню выбора не шире --qrl-comp-popup-max-width, подпись пункта переносится', () => {
    const picker = read('apps/docs/src/components/HeaderPicker.tsx')
    expect(picker.match(/<SelectTrigger\b/g)).toHaveLength(1)
    expect(picker).toContain(
      '<SelectTrigger variant="ghost" start={<TriggerIcon />} />',
    )
    expect(picker).toContain('version: Tag')
    expect(picker).toMatch(/\n\s+wrap\n/)
    expect(picker).toContain('data-header-picker-popup')
    expect(picker).toContain('= useTriggerWidth()')
    expect(picker).toContain("kind === 'version' ? { width: minWidth }")
    expect(read('apps/docs/src/styles/custom.css')).toMatch(
      /\[data-header-picker-popup\] \{\s+max-width: min\(var\(--qrl-comp-popup-max-width\)/,
    )
  })
})
