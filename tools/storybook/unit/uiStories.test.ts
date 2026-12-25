import { guideStepCounts, popupStepIds } from '../../../tools/docs/catalog'
import { storyNames, storyPath } from '../../../tools/docs/storyPaths.ts'
/**
 * У каждого компонента публичного входа `/ui` есть история в UI Kit или Grid UI:
 * новый примитив без истории роняет тест.
 * Запуск: npx vitest run --config vitest.node.config.ts
 */
import { readFileSync, readdirSync } from 'node:fs'

import { isValidElement } from 'react'
import ts from 'typescript'
import { uiValues as uiExports } from '../../../tests/integration/uiEntry'
import { uiDocsApi, uiDocsProgram } from '../../../tools/docs/ui-docs-api'
import { checkUiDefaults } from '../../docs/ui-defaults'
import { componentGuide } from '../../../apps/storybook-ui/stories/componentGuide'
import { uiPages } from '../../docs/ui-reference'
import apiTypes from '../../docs/ui-reference/schema.json'
import { beforeAll, describe, expect, it, vi } from 'vitest'

function readDocs(path: string) {
  return read(path).replace(
    /<h([23]) id="[^"]+">\s*(<DocsText [^>]+>)\s*<\/h\1>/g,
    (_, level, heading) => '#'.repeat(Number(level)) + ' ' + heading,
  )
}
function showsAsyncProp(code: string, component: string, prop: string) {
  if (!code.includes(prop)) return false
  const file = ts.createSourceFile(
    'example.tsx',
    code,
    ts.ScriptTarget.Latest,
    false,
    ts.ScriptKind.TSX,
  )
  function usesProp(node: ts.Node): boolean {
    // Typed map callbacks construct items rather than rendering JSX components.
    if (ts.isArrowFunction(node) && node.type?.getText(file) === component) {
      const body = ts.isParenthesizedExpression(node.body)
        ? node.body.expression
        : node.body
      if (
        ts.isObjectLiteralExpression(body) &&
        body.properties.some(
          property =>
            ts.isPropertyAssignment(property) &&
            property.name.getText(file) === prop,
        )
      )
        return true
    }
    if (
      (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) &&
      // Compound JSX names use dots, while DocsApi uses the exported props prefix.
      node.tagName.getText(file).replaceAll('.', '') === component &&
      node.attributes.properties.some(
        attr => ts.isJsxAttribute(attr) && attr.name.getText(file) === prop,
      )
    )
      return true
    return ts.forEachChild(node, child => usesProp(child) || undefined) ?? false
  }
  return usesProp(file)
}

// UG5 и UG6 читают тексты и код без браузера. Рендер Source проверяется в Storybook.
vi.mock('@storybook/addon-docs/blocks', () => ({ Source: () => null }))

const read = (path: string) =>
  readFileSync(
    path.startsWith('../stories/')
      ? storyPath(path.slice(11))
      : new URL(path, import.meta.url),
    'utf8',
  )

const uiStoryTitles = () => {
  return storyNames()
    .filter(file => /^UI\..+\.stories\.tsx$/.test(file))
    .flatMap(file =>
      [
        ...read(`../stories/${file}`).matchAll(
          /title: '(Quarelle\/(?:UI Kit|Grid UI)\/[^']+)'/g,
        ),
      ].map(match => match[1]!),
    )
}

/** Модули кита с компонентом: файл ui или grid/controls с именем с заглавной буквы. */
const kitModules = (dir = 'ui/'): string[] =>
  readdirSync(new URL('../../../libs/' + dir, import.meta.url), {
    withFileTypes: true,
  }).flatMap(entry =>
    entry.name === 'test'
      ? []
      : entry.isDirectory()
        ? kitModules(`${dir}${entry.name}/`)
        : /^[A-Z]\w*\.tsx$/.test(entry.name)
          ? [`${dir}${entry.name.slice(0, -4)}`]
          : [],
  )

/** Имена, под которыми история покрывает модуль: имя файла и его компонентов. */
const coveringNames = (module: string) => [
  module.split('/').at(-1)!,
  ...[
    ...read(`../../../libs/${module}.tsx`).matchAll(/export const ([A-Z]\w*)/g),
  ].map(match => match[1]!),
]

/** Последняя часть подписи истории и все её части слитно: `Popup/Panel` — `Panel`, `PopupPanel`. */
const titleNames = (title: string) => {
  const parts = title.split('/').slice(2)
  return [parts.at(-1)!, parts.join('')]
}

/** Модули кита без своей истории — с причиной. */
const WITHOUT_STORY: Record<string, string> = {
  'ui/locale/src/UiLocaleProvider':
    'Язык и формат поддерева в Standards / Content / Language and region',
  'ui/popup/src/surface/PopupSurface': 'Границы и прокрутка в Popover / Sizing',
  'ui/popup/src/panel/PopupPanel':
    'Заголовок и действия в Popover / Long title and actions',
  'ui/popup/src/items/PopupGroup': 'Группы команд в Menu / Variants',
  'ui/popup/src/items/PopupItem':
    'Перенос названия команды в Menu / Long label',
  'ui/popup/src/results/PopupSkeletonRows':
    'Загрузка раздела в Menu / Section loading',
  'ui/popup/src/surface/PortalLanguage':
    'Внутренний перенос языка триггера в портал Menu и Popover, ADR 0359',
  'ui/field/src/text-area-popover/TextAreaPopover':
    'Общий гайд и пример в TextArea / Popover',
  'ui/list-box/src/CollectionStatus':
    'Состояния загрузки и повтора в ListBox, Select и Combobox',
  'ui/list-box/src/OptionRow':
    'Внутренняя строка выбора в Variants у ListBox, Select и Combobox, ADR 0365',
  'ui/list-box/src/ListBoxSkeleton':
    'Скелеты первой загрузки и дозагрузки в ListBox',
  'ui/tag/src/TagGroupMotion':
    'Внутренняя анимация группы в Tag / Removal и Common / Motion / TagGroup',
  'ui/checkbox/src/CheckboxView':
    'вид флажка только для чтения — история Checkbox «Read only»',
  'grid/rendering/src/controls/ToolbarButton/ToolbarButton':
    'Команды тулбара в Panels.Toolbar',
  'grid/rendering/src/controls/ToolbarButton/ToolbarSkeleton':
    'Загрузка тулбара в Panels.Toolbar',
  'grid/rendering/src/controls/StatusIcon/StatusIcon':
    'Причина ошибки в DataLoading.ServerActions',
  'grid/rendering/src/controls/Question/Question':
    'Подтверждение сброса в Panels.UnsavedChanges',
  'grid/rendering/src/controls/LoadMoreError/LoadMoreError':
    'Ошибка дозагрузки в DataLoading.InfiniteScroll',
  'grid/rendering/src/controls/LinearProgress/LinearProgress':
    'Обновление данных в DataLoading.Refresh',
  'grid/rendering/src/controls/CellIssue/CellIssuePopup':
    'ленивый поповер отметки — история CellIssue «Popover open»',
  'ui/tooltip/src/TooltipImpl':
    'ленивый попап подсказки — история Tooltip «Open»',
  'grid/rendering/src/controls/cellControls/CellInvalid':
    'невидимая метка: ставит ячейке aria-invalid, вида у неё нет',
  'ui/selection/src/SelectionFeedback':
    'общие подсказки и ошибки — истории Limits у CheckboxGroup и ListBox',
  'ui/stub/src/States': 'общие состояния показаны в историях Stub и ListBox',
  'ui/icons/src/EmptyStateIllustration':
    'иллюстрация заглушки — история Stub «Playground»',
  'ui/field/src/phone/PhoneCountry':
    'выбор страны в PhoneField — история Country',
  'ui/field/src/layout/FieldLayout':
    'внутренняя разметка TextField — истории Validation и Shared layout',
  'ui/field/src/search/SearchMatch':
    'фрагмент подписи найденного текста — поиск в справке Shortcuts sheet',
  'ui/popup/src/levels/PopupLevels':
    'Внутренний механизм смены уровня покрыт публичной историей PanelStack.',
  'ui/popup/src/menu/MenuSections':
    'Переходы и загрузка покрыты историями Menu / Sections и Section loading.',
  'ui/popup/src/menu/MenuParts':
    'внутренние адаптеры ролей — Menu / Variants и Customization / Components / Header sorting',
  'ui/popup/src/results/PopupEmptyState':
    'Адаптер пустой выдачи — PhoneField / Playground и Visual tests / Popovers / Playground (columns, shortcuts), поиск zzzzzz.',
  'ui/popup/src/results/PopupSearchResults':
    'область результатов и края прокрутки — поиск в колонках Portal theme',
  'ui/popup/src/items/ItemButton':
    'кнопка пункта и записи поповера — действия в журнале ошибок и черновиках',
}

/** Компоненты кита поповеров и контролы этапа 2 (ADR 0183, PK8). */
const POPUP_KIT = [
  'Popover',
  'ListItem',
  'Menu',
  'Field',
  'SearchField',
  'ListBox',
  'Calendar',
  'Select',
  'SelectTrigger',
  'RadioGroup',
  'Checkbox',
]

// Count hosts as well as panels supplied to a shared host by a plugin.
function ownsPopup(text: string) {
  return (
    /@base-ui\/react\/(popover|menu|combobox|select|context-menu)['"]/.test(
      text,
    ) ||
    /<(?:PopupSurface|PopupPanel|MenuSurface|Popover\.Content|Menu\.Content)\b/.test(
      text.replace(/\/\*[^]*?\*\//g, ''),
    )
  )
}
const popupFiles = (dir: string): string[] =>
  readdirSync(new URL(`../../../libs/${dir}/`, import.meta.url), {
    withFileTypes: true,
  }).flatMap(entry =>
    entry.isDirectory()
      ? popupFiles(`${dir}/${entry.name}`)
      : entry.name.endsWith('.tsx') &&
          ownsPopup(read(`../../../libs/${dir}/${entry.name}`))
        ? [`${dir}/${entry.name.slice(0, -4)}`]
        : [],
  )

describe('истории UI-примитивов', () => {
  it('PK22: у каждого модуля кита ui/ с компонентом есть история в UI Kit или Grid UI или причина без неё', () => {
    const modules = [
      ...kitModules(),
      ...kitModules('grid/rendering/src/controls/'),
    ]
    expect(modules.length).toBeGreaterThanOrEqual(40)
    const covered = new Set(uiStoryTitles().flatMap(titleNames))
    expect(
      modules.filter(
        module =>
          !(module in WITHOUT_STORY) &&
          !coveringNames(module).some(name => covered.has(name)),
      ),
    ).toEqual([])
    // Список без устаревших записей: модуль существует и своей истории у него нет.
    expect(
      Object.keys(WITHOUT_STORY).filter(
        module =>
          !modules.includes(module) ||
          coveringNames(module).some(name => covered.has(name)),
      ),
    ).toEqual([])
  })

  it('PK8: у компонентов кита поповеров и контролов этапа 2 есть история: первой Playground с контролами, состояния без контролов', () => {
    const covered = new Set(uiStoryTitles().flatMap(titleNames))
    expect(POPUP_KIT.filter(name => !covered.has(name))).toEqual([])
    for (const [owner, scenarios] of Object.entries({
      Popover: ['PopoverSizing', 'PopoverLongLabel'],
      Menu: ['MenuVariants', 'MenuLongLabel', 'MenuSectionLoading'],
    })) {
      const source = read('../stories/UI.' + owner + '.stories.tsx')
      const names = [...source.matchAll(/^export const (\w+)/gm)].map(
        match => match[1],
      )
      expect(names, owner).toEqual(expect.arrayContaining(scenarios))
    }
    for (const name of POPUP_KIT) {
      const file = `../stories/UI.${name}.stories.tsx`
      const story = read(file)
      const exports = [...story.matchAll(/^export const (\w+)/gm)].map(
        match => match[1]!,
      )
      expect(exports[0], name).toMatch(/Playground$/)
      const rest = story.slice(story.indexOf(`export const ${exports[1]}`))
      expect(rest, name).not.toMatch(/defaultControls\(/)
    }
  })

  it('PK9: у каждой поверхности и панели грида есть проверяемый сценарий', () => {
    const file = 'VisualPopovers.vr.stories.tsx'
    const text = read('../stories/' + file)
    const ids = popupStepIds(text)
    const sources = [...text.matchAll(/sources:\s*\[([^\]]*)\]/g)].map(
      ([, list]) =>
        [...list!.matchAll(/'((?:grid|plugins|shared)\/[\w./-]+)'/g)].map(
          match => match[1]!,
        ),
    )
    expect(sources).toHaveLength(ids.length)
    for (const [index, owners] of sources.entries())
      expect(owners, ids[index]).not.toHaveLength(0)
    const fullText = read(
      '../stories/__tests__/visual/overflow-tooltip.test.tsx',
    )
    for (const id of ['FTP1', 'FTP2', 'FTP3'])
      expect(fullText).toContain("test('" + id + ':')
    const covered = new Set([
      ...sources.flat(),
      'grid/rendering/src/FullTextPopover',
    ])
    const files = ['grid', 'plugins'].flatMap(popupFiles)
    expect([...covered].sort()).toEqual(files.sort())
    expect(
      guideStepCounts([{ file, text }]).get(file + ':PopupAssembled'),
    ).toBe(ids.length + 1)
    expect(text).toContain("id: 'tessera-ui-popup-assembled'")
    expect(text).toContain('export const AssembledPlayground')
  })

  it('обнаруживает вложенные панели и отклоняет повторный идентификатор шага', () => {
    for (const host of [
      'PopupSurface',
      'PopupPanel',
      'MenuSurface',
      'Popover.Content',
      'Menu.Content',
    ])
      expect(ownsPopup('<' + host + ' />')).toBe(true)
    expect(ownsPopup('/* <Popover.Content /> */')).toBe(false)
    expect(() =>
      popupStepIds("const POPUPS = [\n    id: 'a',\n    id: 'a',\n]"),
    ).toThrow(/duplicate/)
  })

  it('у каждого компонента /ui есть история в UI Kit или Grid UI', () => {
    // Провайдеры без своей разметки проверяем в контексте использования.
    expect(read('../stories/standards/content.stories.tsx')).toContain(
      '<UiLocaleProvider',
    )
    const components = uiExports().filter(
      name =>
        !/^use[A-Z]/.test(name) &&
        !['UiPortalProvider', 'UiLocaleProvider'].includes(name),
    )
    expect(components.length).toBeGreaterThanOrEqual(10)
    const titles = uiStoryTitles().map(title =>
      title.split('/').slice(2).join('/'),
    )
    const sharedStories: Record<string, string> = {
      TextAreaPopover: 'TextArea',
      FieldError: 'Field',
      TagGroup: 'Tag',
      ListBoxSkeleton: 'ListBox',
      EmptyState: 'Stub',
      LoadErrorState: 'Stub',
    }
    expect(
      components.filter(name => !titles.includes(sharedStories[name] ?? name)),
    ).toEqual([])
    expect(read('../stories/UI.ListBox.stories.tsx')).toContain(
      '<ListBoxSkeleton',
    )
    for (const name of ['EmptyState', 'LoadErrorState']) {
      for (const page of ['Stub', 'ListBox'])
        expect(read('../stories/UI.' + page + '.stories.tsx')).toContain(
          '<' + name,
        )
    }
    expect(read('../stories/UI.RadioGroup.stories.tsx')).toContain(
      '<RadioGroup.Item',
    )
  })

  it('разделы каталога совпадают с группами Storybook, ссылки на истории сохраняются', () => {
    const catalog = read('../../../docs/ui-kit/catalog.md').replaceAll(
      '\r\n',
      '\n',
    )
    const files: string[] = []
    for (const section of ['UI Kit', 'Grid UI']) {
      const body = catalog
        .split('\n## ' + section + '\n')[1]!
        .split('\n## ')[0]!
      for (const [, file] of body.matchAll(/\/(UI\.\w+\.stories\.tsx)\)/g)) {
        files.push(file!)
        const source = read('../stories/' + file)
        const title = source.match(/^ {2}title: '([^']+)'/m)?.[1]
        const prefix = 'Quarelle/' + section + '/'
        expect(title, file).toMatch(new RegExp('^' + prefix))
        const slug = title!
          .slice(prefix.length)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
        // ADR 0293 preserves existing Storybook links.
        const stableSlug =
          title === 'Quarelle/UI Kit/RadioGroup' ? 'radio' : slug
        expect(source, file).toContain("id: 'tessera-ui-" + stableSlug + "'")
      }
    }
    const stories = storyNames().filter(file =>
      /^UI\..+\.stories\.tsx$/.test(file),
    )
    expect(files.sort()).toEqual(stories.sort())
  })

  it('UG10: каждое поле имеет самостоятельную историю Overflow без Controls', () => {
    const fields = uiStoryTitles()
      .map(title => title.split('/').at(-1)!)
      .filter(name => name.endsWith('Field'))
    expect(fields).toContain('Field')
    for (const name of fields) {
      const source = read('../stories/UI.' + name + '.stories.tsx')
      const story = source
        .split('export const ' + name + 'Overflow:')[1]
        ?.split('export const ')[0]
      expect(story, name).toContain("name: 'Overflow'")
      expect(story, name).toContain('parameters: noControls()')
    }
  })

  it('UG7: сравнения используют общую матрицу Checkbox', () => {
    const gallery = read('../stories/__mocks__/VariantGallery.tsx')
    expect(gallery).toContain('<VariantGrid')
    for (const file of storyNames()) {
      if (!/^UI\..+\.stories\.tsx$/.test(file)) continue
      const variants = read('../stories/' + file)
        .split("name: 'Variants'")[1]
        ?.split('export const ')[0]
      if (variants) expect(variants, file).toMatch(/<Variant(Grid|Gallery)\b/)
    }
  })

  const asyncRows = read('../../../docs/ui-kit/reference/async-states.md')
    .split('## Матрица компонентов')[1]!
    .split('## Истории')[0]!
    .split(/\r?\n/)
    .filter(row => /^\|\s*\w+\s*\|/.test(row))
    .map(row =>
      row
        .split('|')
        .slice(1, -1)
        .map(cell => cell.trim()),
    )

  it('Choice modes only describe synchronous selection', () => {
    const modes = read('../stories/DocsText.tsx').split(
      'export function ChoiceModes',
    )[1]!
    expect(modes.split('  return (')[0]).not.toContain("'pending'")
  })

  it('UAS1: у каждой проверенной карточки есть решение об ожидании', () => {
    const catalog = read('../../../docs/ui-kit/catalog.md')
    const cards = [...catalog.matchAll(/^- \[x\] \[(\w+)\]/gm)].map(m => m[1])
    expect(asyncRows.map(row => row[0]).sort()).toEqual(cards.sort())
    for (const row of asyncRows) {
      expect(row).toHaveLength(4)
      expect(row.every(Boolean), row[0]).toBe(true)
    }
  })

  it('UAS2: свойства ожидания совпадают с API и показаны в обеих локалях Docs', async () => {
    const pages = import.meta.glob<{
      api: import('../../../apps/storybook-ui/stories/DocsApi').ApiSections
      states?: import('../../../apps/storybook-ui/stories/DocsText').DocsStates
    }>('../../../apps/storybook-ui/stories/UI.*.docs.tsx')
    const properties = new Set([
      'pending',
      'aria-busy',
      'busy',
      'loading',
      'validating',
      'loadState',
      'loadingState',
      'pendingKeys',
    ])
    for (const [name, declared] of asyncRows) {
      const { api, states } =
        await pages[
          '../../../apps/storybook-ui/stories/UI.' + name + '.docs.tsx'
        ]!()
      const expected: string[] = []
      for (const component of Object.keys(api)) {
        const schema = apiTypes[component as keyof typeof apiTypes]
        for (const prop of Object.keys(schema).filter(key =>
          properties.has(key),
        )) {
          const id = component + '.' + prop
          expected.push(id)
          for (const locale of ['ru', 'en'] as const) {
            const shown = Object.values(states ?? {}).some(state =>
              showsAsyncProp(state.example[locale], component, prop),
            )
            expect(shown, id + ' ' + locale).toBe(true)
          }
        }
      }
      const actual =
        declared === '—'
          ? []
          : declared!.split(',').map(item => item.trim().replaceAll('`', ''))
      expect(actual.sort(), name).toEqual(expected.sort())
    }
  })

  it('UIC1: карта композиции охватывает все карточки UI Kit и Grid UI', () => {
    const catalog = read('../../../docs/ui-kit/catalog.md')
    const map = read('../../../docs/ui-kit/reference/composition.md')
    const cards = [...catalog.matchAll(/^- \[.\] \[(\w+)\]/gm)].map(m => m[1])
    const rows = [...map.matchAll(/^\|\s+(\w+)\s+\|/gm)].map(m => m[1])
    expect(rows.sort()).toEqual(cards.sort())
  })

  it('UG4: карточки охватывают все компоненты, а гайд, Docs и переводы появляются вместе', () => {
    const root = '../../../docs/ui-kit/'
    const catalog = read(root + 'catalog.md')
    const cards = [
      ...catalog.matchAll(/^- \[([ x])\] \[(\w+)\]\(([^)]+)\)(.*) — (.+)$/gm),
    ]
    const files = storyNames()
    const components = files.flatMap(file => {
      const name = /^UI\.(\w+)\.stories\.tsx$/.exec(file)?.[1]
      return name ? [name] : []
    })
    expect(cards.map(card => card[2]).sort()).toEqual(components.sort())
    const complete: string[] = []
    for (const [, status, name, path, links] of cards) {
      const base = `UI.${name}`
      expect(path).toBe(
        `../../${storyPath(base + '.stories.tsx').replaceAll('\\', '/')}`,
      )
      if (status !== 'x') continue
      complete.push(name!)
      expect(uiExports(), name + ' должен быть доступен из /ui').toContain(name)
      expect(links).toContain(`(components/${name}.md)`)
      expect(read(root + `components/${name}.md`)).toContain(
        base + '.stories.tsx',
      )
      const docs = readDocs('../stories/' + base + '.mdx')
      expect(docs).toContain(`from './${base}.stories'`)
      expect(docs).toContain(`from './${base}.docs'`)
      expect(docs).toContain('<DocsText')
      const stories = read('../stories/' + base + '.stories.tsx')
      const sections = docs.split(/^## /m).slice(1)
      const source = read('../stories/' + base + '.mdx')
      const headings = [...source.matchAll(/<h2 id="([^"]+)">/g)].map(
        match => match[1],
      )
      expect(headings[0], name).toBe('usage')
      const hasVariants = headings.includes('variants')
      const order = [
        'usage',
        'variants',
        'composition',
        'behavior',
        'states',
        'accessibility',
        'styling',
      ]
      expect(headings, name).toEqual(order.filter(id => headings.includes(id)))
      const ids = [...source.matchAll(/ id="([^"]+)"/g)].map(match => match[1])
      expect(new Set(ids).size, name).toBe(ids.length)
      expect(sections.length, name).toBe(headings.length + 1)
      const guide = read(root + 'components/' + name + '.md')
      const guideHeadings = guide
        .split(/^## /m)
        .slice(1)
        .map(part => part.split(/\r?\n/)[0])
      expect(guideHeadings[0], name).toBe('Использование')
      expect(guideHeadings.includes('Варианты'), name).toBe(hasVariants)
      if (hasVariants) expect(guideHeadings[1], name).toBe('Варианты')
      for (const canvas of source.matchAll(/<Canvas\s[^>]+>/g))
        expect(canvas[0], name).toContain('sourceState="none"')
      expect(sections.pop()?.trim().replaceAll('\r', ''), name).toBe(
        'API\n\n<DocsApi sections={api} />',
      )
      for (const section of sections) {
        const content = section
        expect(content, name + ' ' + content.split('\n')[0]).toMatch(
          /<Canvas\s+of=\{Stories\.\w+\}/,
        )
      }
      const examples = [...stories.matchAll(/^export const (\w+)/gm)].map(
        match => match[1],
      )
      const previews = [
        ...docs.matchAll(/<Canvas\s+of=\{Stories\.(\w+)\}/g),
      ].map(match => match[1])
      // Overlay показывает контраст поверх иллюстрации. Выбор оформления уже объясняет Variants.
      const standalone = name === 'IconButton' ? ['IconButtonOverlay'] : []
      if (!hasVariants) standalone.push(examples[1]!)
      for (const id of standalone) expect(examples, name).toContain(id)
      expect(previews, name).toEqual(
        examples.filter(id => !standalone.includes(id)),
      )
      expect(sections[0], name).toContain(`<Canvas of={Stories.${examples[0]}}`)
      if (hasVariants) {
        expect(sections[1]?.match(/<Canvas\b/g), name).toHaveLength(1)
        expect(sections[1], name).toContain(
          `<Canvas of={Stories.${examples[1]}}`,
        )
        expect(sections[1], name).toContain('.variantCode}')
      } else {
        expect(docs, name).not.toContain('.variantCode}')
      }
      expect(read('../stories/' + base + '.docs.tsx')).toContain(
        'DocsTranslation',
      )
    }
    const guides = readdirSync(new URL(root + 'components/', import.meta.url))
    expect(guides.filter(file => file.endsWith('.md')).sort()).toEqual(
      // The provider guide uses the shared Standards / Content story (catalog.md).
      [...complete, 'UiLocaleProvider'].map(name => name + '.md').sort(),
    )
    for (const suffix of ['.mdx', '.docs.tsx']) {
      expect(
        files
          .filter(file => file.startsWith('UI.') && file.endsWith(suffix))
          .sort(),
      ).toEqual(complete.map(name => 'UI.' + name + suffix).sort())
    }
  })

  it.each([
    ['Standards', ''],
    ['Patterns', 'patterns/'],
  ])(
    'UI Kit %s подключает каждую страницу из исходного Markdown',
    (section, folder) => {
      const source = 'docs/ui-kit/' + folder
      const files = readdirSync(
        new URL('../../../' + source, import.meta.url),
      ).filter(
        file =>
          file.endsWith('.md') && !['catalog.md', 'README.md'].includes(file),
      )
      const dir =
        '../../../apps/storybook-ui/stories/' + section.toLowerCase() + '/'
      const pages = readdirSync(new URL(dir, import.meta.url)).filter(file =>
        file.endsWith('.mdx'),
      )
      expect(pages.sort()).toEqual(files.map(file => file + 'x').sort())
      for (const file of files) {
        const page = read(dir + file + 'x')
        expect(page).toContain(source + file + '?raw')
        expect(page.replace(/\s+/g, ' ')).toContain(
          '<Meta title="Quarelle/UI Kit/' + section + '/',
        )
      }
    },
  )

  it('rejects ambiguous guide sections and missing TSX examples', () => {
    const section = '## Example\r\n\r\nFirst.\r\n\r\nSecond.\r\n\r\n'
    const code = '```tsx\r\n<Button />\r\n```\r\n'
    const guide = componentGuide(section + code + 'Internal notes.')
    expect(
      guide.state({
        title: { ru: 'Example', en: 'Example' },
        description: 'Text',
        example: 'Code',
      }).description.ru,
    ).toBe('First.\n\nSecond.')
    expect(guide.example('Example')).toBe('<Button />')
    expect(guide.example('Example', [['Button', 'Link']])).toBe('<Link />')
    expect(() => guide.example('Example', [['Missing', 'Link']])).toThrow(
      'missing example text',
    )
    expect(() => componentGuide(section).example('Example')).toThrow(
      'missing TSX',
    )
    expect(() =>
      componentGuide(section + section).description('Example'),
    ).toThrow('found 2')
    expect(() => guide.description('Unknown')).toThrow('found 0')
  })

  it('UG9: «Использование» идёт сразу после названия в Docs и гайде', async () => {
    type Copy = {
      usage: { ru: string; en: string }
      usageText: { ru: string; en: string }
      example: { ru: { props: { code: string } } }
    }
    const pages = import.meta.glob<Record<string, Copy>>(
      '../../../apps/storybook-ui/stories/UI.*.docs.tsx',
    )
    for (const [path, load] of Object.entries(pages)) {
      const name = path.split('UI.')[1]!.split('.')[0]!
      const mdx = readDocs('../stories/UI.' + name + '.mdx')
      const start = mdx.match(
        /^# [^\r\n]+\s+## <DocsText text=\{(\w+)\.usage\} \/>\s+<p>\s*<DocsText text=\{\1\.usageText\} \/>/m,
      )
      expect(start, name).toBeTruthy()
      const { usage, usageText, example } = (await load())[start![1]!]
      expect(usage, name).toEqual({ ru: 'Использование', en: 'Usage' })
      for (const locale of ['ru', 'en'] as const) {
        const text = usageText[locale].trim()
        const sentences = new Intl.Segmenter(locale, {
          granularity: 'sentence',
        })
        expect([...sentences.segment(text)], name + ' ' + locale).toHaveLength(
          1,
        )
        expect(text, name).not.toMatch(/^(?:использу(?:йте|ется|ют)|use\b)/i)
      }
      const guide = read(
        '../../../docs/ui-kit/components/' + name + '.md',
      ).replaceAll('\r', '')
      expect(guide.split('\n\n').slice(1, 3), name).toEqual([
        '## Использование',
        usageText.ru,
      ])
      expect(example.ru.props.code, name).toBe(
        guide.split('```tsx\n')[1].split('\n```')[0].trim(),
      )
    }
  })

  describe('генератор UI Docs', () => {
    let program: ts.Program
    beforeAll(() => {
      program = uiDocsProgram()
    })

    it('воспроизводит снимок типов, JSDoc и значений по умолчанию', () => {
      expect(
        apiTypes,
        'Обновите типы через node tools/docs/ui-docs-api.ts',
      ).toEqual(uiDocsApi(program))
    })

    it('отклоняет значение внутренней поверхности в публичном Tooltip', () => {
      const stale = {
        ...apiTypes,
        Tooltip: {
          ...apiTypes.Tooltip,
          interactive: { defaultValue: 'false' },
        },
      }
      expect(() => checkUiDefaults(program, stale)).toThrow(
        /Tooltip\.interactive @defaultValue false ≠ true .*Tooltip\.tsx:\d+/,
      )
    })
  })

  it('UG8: справочник Docs соответствует типам /ui и переведён на оба языка', async () => {
    const pages = import.meta.glob<{
      api: Record<string, Record<string, string | readonly [string, string]>>
    }>('../../../apps/storybook-ui/stories/UI.*.docs.tsx')
    const covered: string[] = []
    for (const [path, load] of Object.entries(pages)) {
      const { api } = await load()
      const name = path.split('UI.')[1]!.split('.')[0]!
      expect(api, path).toHaveProperty(name)
      expect(api, path).toBe(uiPages[name as keyof typeof uiPages])
      const guide = read('../../../docs/ui-kit/components/' + name + '.md')
      expect(guide, name).toContain('/' + name.toLowerCase() + '/#props)')
      expect(guide, name).not.toMatch(/^\| Свойство +\|/m)
      for (const [section, fields] of Object.entries(api)) {
        covered.push(section)
        const schema: Record<
          string,
          { description: string; required: boolean; translateDefault?: boolean }
        > = apiTypes[section as keyof typeof apiTypes]
        expect(Object.keys(fields).sort(), section).toEqual(
          Object.keys(schema).sort(),
        )
        for (const [key, translation] of Object.entries(fields)) {
          const id = section + '.' + key
          const prop = schema[key]
          const [ru, value] =
            typeof translation === 'string' ? [translation] : translation
          expect(prop.description.trim(), id).toBeTruthy()
          expect(ru.trim(), id).toBeTruthy()
          expect(Boolean(value?.trim()), id).toBe('translateDefault' in prop)
          if (prop.required) expect(prop, id).not.toHaveProperty('defaultValue')
        }
      }
    }
    expect(covered.sort()).toEqual(Object.keys(apiTypes).sort())
    // Shared declarations must not obscure defaults set by individual components.
    expect(apiTypes.Button.variant.defaultValue).toBe("'outline'")
    expect(apiTypes.IconButton.variant.defaultValue).toBe("'ghost'")
    expect(apiTypes.MenuItem.closeOnSelect.defaultValue).toBe('true')
    expect(apiTypes.MenuCheckboxItem.closeOnSelect.defaultValue).toBe('false')
    expect(apiTypes.SearchField.defaultValue.defaultValue).toBe("''")
    expect(apiTypes.Tooltip.longPress.defaultValue).toBe('overflowOnly')
    expect(apiTypes.ListBox.loadingState).not.toHaveProperty('defaultValue')
  })

  it('UG3: у Button есть гайд и живые примеры в Storybook Docs', () => {
    const guide = read('../../../docs/ui-kit/components/Button.md')
    const docs = readDocs('../stories/UI.Button.mdx')
    expect(guide).toContain('UI.Button.stories.tsx')
    const headings = [
      ...docs.matchAll(/^## <DocsText text=\{buttonDocs\.(\w+)\} \/>/gm),
    ]
    expect(headings.map(match => match[1])).toEqual([
      'usage',
      'variants',
      'composition',
      'behavior',
      'accessibility',
    ])
    expect(
      [...read('../stories/UI.Button.mdx').matchAll(/ id="([^"]+)"/g)].map(
        match => match[1],
      ),
    ).toEqual([
      'usage',
      'variants',
      'composition',
      'hierarchy',
      'behavior',
      'long-label',
      'links',
      'danger',
      'disabled',
      'async-actions',
      'pending',
      'busy',
      'accessibility',
    ])
    const chapters = docs.split(/^## /m)
    for (const [index, story] of [
      'ButtonPlayground',
      'ButtonVariants',
      'ButtonComposition',
      'ButtonLinks',
      'ButtonKeyboard',
    ].entries()) {
      expect(chapters[index + 1]).toContain(
        '<Canvas of={Stories.' + story + '}',
      )
    }
    expect(chapters[3]).toContain('<Canvas of={Stories.ButtonHierarchy}')
    expect(chapters[3]).toContain('buttonDocs.hierarchyCode')
    const behavior = chapters[4]!
    expect(behavior).toContain('<Canvas of={Stories.ButtonLongLabel}')
    expect(behavior).toContain('<code>pending</code>')
    expect(behavior).toContain('<code>aria-busy</code>')
    expect(behavior).toContain('<DocsState state={states.pending} level={4}')
    expect(behavior).toContain('<DocsState state={states.busy} level={4}')
    expect(behavior.indexOf('<table>')).toBeGreaterThan(
      behavior.indexOf('buttonDocs.asyncActions'),
    )
    expect(behavior.indexOf('</table>')).toBeLessThan(
      behavior.indexOf('states.pending'),
    )
  })

  it('UG6: примеры Docs и гайдов используют публичные импорты пакета', async () => {
    const entries = ['@quarelle/core', '@quarelle/plugins', '@quarelle/ui']
    const components = uiExports()
    const check = (code: string, path: string) => {
      expect(code, path).not.toMatch(/@quarelle\/[^'"]+\/style\.css/)
      const file = ts.createSourceFile(
        'example.tsx',
        code,
        ts.ScriptTarget.Latest,
        false,
        ts.ScriptKind.TSX,
      )
      const { diagnostics } = ts.transpileModule(code, {
        fileName: 'example.tsx',
        compilerOptions: {
          jsx: ts.JsxEmit.Preserve,
          target: ts.ScriptTarget.Latest,
        },
        reportDiagnostics: true,
      })
      expect(
        diagnostics?.map(d => d.messageText),
        path,
      ).toEqual([])
      for (const statement of file.statements) {
        if (
          !ts.isImportDeclaration(statement) ||
          !ts.isStringLiteral(statement.moduleSpecifier)
        )
          continue
        const from = statement.moduleSpecifier.text
        const context = path + ' → ' + statement.getText(file)
        expect(from, context).not.toMatch(
          /^(?:[./]|@\/|src\/|storybook\/|@storybook\/)/,
        )
        if (from.startsWith('@quarelle/'))
          expect(entries, context).toContain(from)
        const clause = statement.importClause
        const names = clause?.namedBindings
        if (
          from !== '@quarelle/ui' ||
          clause?.isTypeOnly ||
          !names ||
          !ts.isNamedImports(names)
        )
          continue
        for (const item of names.elements)
          if (!item.isTypeOnly)
            expect(components, context).toContain(
              (item.propertyName ?? item.name).text,
            )
      }
    }

    // Проверяем результат подстановки подписей в Source и примеры состояний,
    // чтобы не смешать их со служебными импортами самой страницы Docs.
    const visit = (value: unknown, path: string) => {
      if (isValidElement<{ code?: string; children?: unknown }>(value)) {
        if (value.props.code) check(value.props.code, path)
        visit(value.props.children, path)
      } else if (
        typeof value === 'string' &&
        (value.includes('import ') || path.includes('.example.'))
      ) {
        check(value, path)
      } else if (value && typeof value === 'object') {
        for (const [key, child] of Object.entries(value))
          visit(child, path + '.' + key)
      }
    }
    for (const [path, load] of Object.entries(
      import.meta.glob('../../../apps/storybook-ui/stories/UI.*.docs.tsx'),
    )) {
      visit(await load(), path)
      const name = path.split('UI.')[1]!.split('.')[0]!
      const guide = read('../../../docs/ui-kit/components/' + name + '.md')
      for (const [, code] of guide.matchAll(/```[jt]sx?\s+([\s\S]*?)```/g))
        check(code!, name + '.md')
    }
  })

  it('UG5: у каждого состояния есть подраздел с объяснением и примером в гайде и в обеих локалях Docs', async () => {
    const modules = import.meta.glob<{
      states?: import('../../../apps/storybook-ui/stories/DocsText').DocsStates
    }>('../../../apps/storybook-ui/stories/UI.*.docs.tsx')
    const expected: Record<string, string[]> = {
      NumberField: [
        'composition',
        'customUnit',
        'events',
        'formatting',
        'percent',
        'percentPrecision',
        'limits',
        'precision',
        'integer',
        'overflow',
        'required',
        'invalid',
        'readOnly',
        'disabled',
      ],
      DecimalField: [
        'composition',
        'customUnit',
        'events',
        'formatting',
        'percent',
        'percentPrecision',
        'currency',
        'currencyPrecision',
        'currencyPaste',
        'limits',
        'precision',
        'exactStep',
        'overflow',
        'required',
        'invalid',
        'readOnly',
        'disabled',
      ],
      Field: [
        'label',
        'composition',
        'actions',
        'controlled',
        'overflow',
        'invalid',
        'compact',
        'readOnly',
        'disabled',
      ],
      Stub: ['retry', 'description', 'responsive'],
      ListBox: [
        'longLabel',
        'keyboard',
        'details',
        'search',
        'refresh',
        'loading',
        'empty',
        'error',
        'retry',
      ],
      SegmentedLinks: ['keyboard', 'section', 'unmatched', 'longLabel'],
      Segments: ['disabledOption', 'disabled', 'longLabel'],
      Switch: ['label', 'checked', 'disabled', 'readOnly'],
      RadioGroup: [
        'label',
        'controlled',
        'disabled',
        'disabledGroup',
        'readOnly',
      ],
      Checkbox: [
        'label',
        'indeterminate',
        'readOnly',
        'disabled',
        'invalid',
        'tooltip',
      ],
      Tooltip: [
        'overflow',
        'disabled',
        'placement',
        'anchor',
        'cursor',
        'interactive',
        'controlled',
        'initial',
        'appearance',
        'touch',
      ],
      TextLink: ['focus'],
      Bubble: ['dot', 'count', 'limit', 'compact'],
      Tag: ['removal', 'fixed', 'overflow', 'keyboard'],
      Combobox: [
        'longLabel',
        'details',
        'single',
        'multiple',
        'fixed',
        'limits',
        'overflow',
        'largeList',
      ],
      Select: ['longLabel', 'details', 'overflow'],
      Menu: ['longLabel', 'keyboard', 'sections'],
      ListItem: ['longLabel', 'actions'],
      NavigationItem: ['longLabel'],
      Button: ['danger', 'pending', 'busy', 'disabled'],
      IconButton: [
        'active',
        'activeIcon',
        'count',
        'draft',
        'errorCount',
        'danger',
        'pending',
        'busy',
        'disabled',
      ],
    }
    for (const [path, load] of Object.entries(modules)) {
      const name = path.split('UI.')[1]!.split('.')[0]!
      const { states } = await load()
      if (expected[name])
        expect(Object.keys(states ?? {}), name).toEqual(
          expect.arrayContaining(expected[name]!),
        )
      if (!states) continue
      const docs = readDocs('../stories/UI.' + name + '.mdx')
      const guide = read('../../../docs/ui-kit/components/' + name + '.md')
      expect(Object.keys(states).length, name).toBeGreaterThan(0)
      for (const [id, state] of Object.entries(states)) {
        expect(docs, name + '.' + id).toMatch(
          new RegExp(
            '<DocsState state=\\{states\\.' +
              id +
              '\\}[^>]*>\\s*<Canvas of=\\{Stories\\.\\w+\\}',
          ),
        )
        for (const locale of ['ru', 'en'] as const) {
          for (const key of ['title', 'description', 'example'] as const) {
            expect(
              state[key][locale].trim(),
              `${name}.${id}.${key}.${locale}`,
            ).not.toBe('')
          }
        }
        const section = guide
          .split(/^#{2,4} /m)
          .find(text => text.split(/\r?\n/)[0] === state.title.ru)
        expect(section, name + '.' + id).toMatch(/\n[^#]*\S[\s\S]*?```tsx\s+\S/)
        expect(section?.replaceAll('\r', ''), name + '.' + id).toContain(
          '```tsx\n' + state.example.ru + '\n```',
        )
      }
    }
  })

  it('BN7: Button экспортируется из /ui и имеет историю Quarelle/UI Kit/Button с контролами варианта, иконки, ожидания и выключения', () => {
    expect(uiExports()).toContain('Button')
    expect(uiStoryTitles()).toContain('Quarelle/UI Kit/Button')
    const story = read('../stories/UI.Button.stories.tsx')
    for (const arg of [
      'variant',
      'withStart',
      'withEnd',
      'pending',
      'disabled',
    ]) {
      expect(story, arg).toMatch(new RegExp(`\\b${arg}:`))
    }
  })

  it('UB5: IconButton экспортируется из /ui; у UI.Button и UI.IconButton есть история «Variants» со всеми вариантами, формами и состояниями', () => {
    expect(uiExports()).toEqual(
      expect.arrayContaining(['Button', 'IconButton']),
    )
    expect(uiStoryTitles()).toContain('Quarelle/UI Kit/IconButton')
    for (const file of ['UI.Button.stories.tsx', 'UI.IconButton.stories.tsx']) {
      const story = read(`../stories/${file}`)
      const variants = story.match(/const VARIANTS = \[([^\]]+)\]/)?.[1]
      expect(variants?.match(/\w+/g)?.sort(), file).toEqual([
        'ghost',
        'outline',
        'overlay',
      ])
      expect(story, file).toContain('options: VARIANTS')
      const body =
        story.split("name: 'Variants'")[1]?.split('export const ')[0] ?? ''
      expect(body, file).toMatch(/VARIANTS\.(flatMap|map)\(/)
      if (file === 'UI.IconButton.stories.tsx') {
        for (const option of ['circle', 'square', 'default', 'compact'])
          expect(body).toContain(`'${option}'`)
        expect(body).toMatch(/\bactive\b/)
      }
      for (const state of ['pending', 'disabled', 'danger']) {
        expect(body, `${file}: ${state}`).toMatch(new RegExp(`\\b${state}\\b`))
      }
    }
  })

  it('SK4: Skeleton экспортируется из /ui и имеет историю Quarelle/UI Kit/Skeleton с контролами размера и анимации', () => {
    expect(uiExports()).toContain('Skeleton')
    expect(uiStoryTitles()).toContain('Quarelle/UI Kit/Skeleton')
    const story = read('../stories/UI.Skeleton.stories.tsx')
    const argTypes = story.slice(story.indexOf('argTypes:'))
    for (const arg of ['width', 'height', 'animation']) {
      expect(argTypes, arg).toMatch(new RegExp(`\\b${arg}: \\{ control`))
    }
  })

  it('SG5: Segments экспортируется из /ui и имеет историю Quarelle/UI Kit/Segments', () => {
    expect(uiExports()).toContain('Segments')
    expect(uiStoryTitles()).toContain('Quarelle/UI Kit/Segments')
  })
})
