import { contrastChecks } from '../../../../../examples/storybook/shared/__tests__/contrastChecks'
import {
  type UiComponents,
  type ColorMode,
  useCreateTable,
  type DataGridProps,
  DataGrid,
} from '@quarelle/core'
import { ProductCheckbox } from '../../_shims/ProductCheckbox'
import axe from 'axe-core'
import { composeStories } from '@storybook/react-vite'
import {
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useMemo,
  useRef,
} from 'react'
import { commands, server, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { __resetLogger } from '../../../../../libs/runtime/diagnostics/src/logger'

import {
  columnPinning,
  columnSorting,
  headerActionMenu,
  pagination,
  rowSelection,
} from '@quarelle/plugins'
import * as themingStories from '../../Theming.stories'
import { guideNext } from '../../__mocks__/catalogPlay'
import { rowState } from '../helpers'
import {
  contrast,
  effectiveBg,
  luminance,
  resolveColor,
  toRgba,
} from '../../../../../examples/storybook/shared/__tests__/visual/a11y-helpers'
import { tableLabels } from '../labels'

// Источник темы и её смена (ADR 0090, TM1–TM10, TM12–TM13): проп `colorMode`, `.dark` у
// предка, переходы при смене, порталы, `color-scheme` и предупреждение о смеси палитр.
// Перф TM11 — `performance/theme-source`.

afterEach(() => {
  document.documentElement.classList.remove('dark')
})

const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
const style = (el: Element) => getComputedStyle(el)

interface Item {
  id: string
  a: string
  b: string
  c: string
}

const COLUMNS = [
  { id: 'a', accessorKey: 'a', header: 'A', footer: 'Σ A', size: 120 },
  { id: 'b', accessorKey: 'b', header: 'B', footer: 'Σ B', size: 140 },
  { id: 'c', accessorKey: 'c', header: 'C', footer: 'Σ C', size: 120 },
]

const Grid = ({
  colorMode,
  style: gridStyle,
  className,
  themeClassName,
  portalContainer,
  components,
}: {
  components?: UiComponents
  colorMode?: ColorMode
  portalContainer?: RefObject<HTMLDivElement | null>
  style?: DataGridProps['style']
  className?: string
  themeClassName?: string
}) => {
  const data = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => ({
        id: `r${i}`,
        a: `A${i}`,
        b: `B${i}`,
        c: `C${i}`,
      })),
    [],
  )
  const table = useCreateTable({
    columns: COLUMNS as never,
    data,
    getRowId: (row: Item) => row.id,
    enableFooter: true,
    state: { columnPinning: { start: ['a'] } } as never,
    plugins: [
      columnPinning(),
      columnSorting(),
      headerActionMenu({ mode: 'always' }),
      rowSelection(),
      pagination(),
    ] as never,
  })
  return (
    <div style={{ width: 560, height: 420 }}>
      <DataGrid
        table={table as never}
        colorMode={colorMode}
        className={className}
        themeClassName={themeClassName}
        style={gridStyle}
        components={components}
        portalContainer={portalContainer}
      />
    </div>
  )
}

/** Грид внутри контейнера; `dark` — класс `.dark` на контейнере, а не на `<html>`. */
const Scene = ({
  colorMode,
  dark = false,
  children,
}: {
  colorMode?: ColorMode
  dark?: boolean
  children?: ReactNode
}) => (
  <div className={dark ? 'dark' : undefined} data-testid="scene">
    <Grid colorMode={colorMode} />
    {children}
  </div>
)

const mount = async (props: Parameters<typeof Scene>[0] = {}) => {
  const screen = await render(<Scene {...props} />)
  await expect
    .poll(() => document.querySelectorAll('.data-grid__body-row').length)
    .toBeGreaterThan(0)
  await expect
    .poll(() => document.querySelector('nav[data-testid="pagination"]'))
    .not.toBeNull()
  await settle()
  return screen
}

const q = (selector: string) => document.querySelector<HTMLElement>(selector)!
const wrapper = () => q('[data-qrl-grid]')
const row = () => q('.data-grid__body-row[data-row-id="r1"]')
const pinnedCell = () =>
  row().querySelector<HTMLElement>('[data-column-id="a"]')!
const plainCell = () =>
  row().querySelector<HTMLElement>('[data-column-id="b"]')!
const textOf = (cell: HTMLElement) =>
  cell.querySelector<HTMLElement>('.data-grid__cell-wrapper-title') ?? cell

/** Ждать окончания переходов цвета. */
const settle = async () => {
  await frame()
  document
    .getAnimations()
    .filter(animation => animation.effect?.getTiming().iterations !== Infinity)
    .forEach(animation => animation.finish())
  await frame()
}

/** Части грида, которые красит тема: фон, текст и рамка. */
const PARTS: Record<string, () => HTMLElement | null> = {
  head: () => q('.data-grid__head'),
  headCell: () => q('.data-grid__head-cell[data-column-id="b"]'),
  row,
  pinnedCell,
  plainCell,
  footer: () => q('.data-grid__footer'),
  footerCell: () => q('.data-grid__footer-cell'),
  statusBar: () => q('nav[data-testid="pagination"]').parentElement,
  checkbox: () => row().querySelector<HTMLElement>('[role="checkbox"]'),
}

const snapshot = () =>
  Object.fromEntries(
    Object.entries(PARTS).map(([name, get]) => {
      const el = get()
      if (!el) return [name, null]
      const s = style(el)
      return [name, `${s.backgroundColor} | ${s.color} | ${s.borderTopColor}`]
    }),
  )

/** Текст ячеек тела, шапки и футера к их видимому фону — порог AA. */
const textContrasts = () =>
  [
    textOf(plainCell()),
    textOf(pinnedCell()),
    q('.data-grid__head-cell[data-column-id="b"]'),
    q('.data-grid__footer-cell'),
  ].map(el => contrast(toRgba(style(el).color), effectiveBg(el)))

/**
 * Смена темы перекрашивает грид в одном кадре: каждый кадр после смены совпадает с
 * покоем, текст держит AA.
 */
const expectSwitchInOneFrame = async (
  change: () => unknown | Promise<unknown>,
  label: string,
) => {
  const before = snapshot()
  await change()
  const frames: Record<string, unknown>[] = []
  const ratios: number[][] = []
  for (let i = 0; i < 4; i++) {
    await frame()
    frames.push(snapshot())
    if (contrastChecks) ratios.push(textContrasts())
  }
  await settle()
  const after = snapshot()
  expect(after, `${label}: тема сменилась`).not.toEqual(before)
  frames.forEach((shot, i) =>
    expect(shot, `${label}: кадр ${i + 1}`).toEqual(after),
  )
  ratios
    .flat()
    .forEach(ratio =>
      expect(ratio, `${label}: текст`).toBeGreaterThanOrEqual(4.5),
    )
}

const schemeOf = (el: Element) => style(el).colorScheme

/** Меню кебаба колонки «B» — в портале. */
const openMenu = async (scope: ParentNode = document) => {
  const kebab = () =>
    scope.querySelector<HTMLElement>(
      `.data-grid__head-cell[data-column-id="b"] [aria-label^="${tableLabels.headerMenu}"]`,
    )
  await expect.poll(kebab).not.toBeNull()
  kebab()!.focus()
  // LZ25. При загрузке меню фокус переходит с заглушки на новую кнопку в следующем кадре.
  await frame()
  await frame()
  await expect.poll(() => kebab() === document.activeElement).toBe(true)
  await userEvent.keyboard('{Enter}')
  await expect
    // Первый Enter загружает модуль меню. Ждём появления панели, а не фиксированную паузу.
    .poll(() => document.querySelector<HTMLElement>('[role="menu"]'), {
      timeout: 10000,
    })
    .not.toBeNull()
  await settle()
  return document.querySelector<HTMLElement>('[role="menu"]')!
}

const closeMenu = async () => {
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => document.querySelector('[role="menu"]')).toBeNull()
}

const isDarkSurface = (el: HTMLElement) =>
  luminance(effectiveBg(el)) < luminance(toRgba(style(el).color))

function ScopedGrid({ colorMode }: { colorMode?: ColorMode } = {}) {
  const host = useRef<HTMLDivElement>(null)
  return (
    <section data-theme-probe="">
      <style>{`
        [data-theme-probe] .data-grid-theme {
          --qrl-comp-popup-bg: rgb(233, 220, 210);
          --qrl-comp-popup-color: rgb(66, 24, 79);
          --qrl-comp-tooltip-bg: rgb(41, 53, 66);
          --qrl-comp-tooltip-fg: rgb(233, 240, 244);
          --qrl-comp-row-bg: rgb(213, 232, 246);
          --qrl-comp-head-bg: rgb(170, 213, 249);
          --qrl-comp-status-bar-bg: rgb(161, 184, 205);
          --qrl-comp-font-family: Georgia, serif;
        }
        [data-theme-probe].alternate .data-grid-theme {
          --qrl-comp-popup-bg: rgb(210, 220, 233);
          --qrl-comp-font-family: monospace;
        }
      `}</style>
      <Grid portalContainer={host} colorMode={colorMode} />
      <div ref={host} data-theme-host="" />
    </section>
  )
}

test('TM14: открытое меню использует контейнер, шрифт и палитру экземпляра', async () => {
  const { container } = await render(<ScopedGrid />)
  const scope = container.querySelector('[data-theme-probe]')!
  const host = scope.querySelector('[data-theme-host]')!
  const menu = await openMenu()
  expect(host.contains(menu)).toBe(true)
  expect(scope.querySelector('[data-qrl-grid]')!.contains(host)).toBe(false)
  await expect
    .poll(() => style(menu).backgroundColor)
    .toBe('rgb(233, 220, 210)')
  expect(style(menu).fontFamily).toContain('Georgia')
  scope.classList.add('alternate')
  await expect
    .poll(() => style(menu).backgroundColor)
    .toBe('rgb(210, 220, 233)')
  expect(style(menu).fontFamily).toBe('monospace')
  await closeMenu()
})

test('Локальная тема и токены обновляют открытое меню, не затрагивая соседний грид', async () => {
  const pair = (themeClassName: string, inline: boolean) => (
    <>
      <style>{`
        .orders-theme { --qrl-comp-popup-bg: rgb(20, 40, 60); }
        .clients-theme { --qrl-comp-popup-bg: rgb(70, 80, 90); }
      `}</style>
      <Grid
        className="layout-only"
        themeClassName={themeClassName}
        style={
          inline
            ? {
                width: '517px',
                marginLeft: 11,
                '--qrl-comp-popup-bg': 'rgb(22, 33, 44)',
                '--qrl-sys-accent': 'rgb(12, 34, 56)',
                '--qrl-comp-z-index-popup': 2019,
                ...{ '--qrl-ref-neutral-50': 'red', '--app-local': 'local' },
              }
            : undefined
        }
      />
      <Grid themeClassName="clients-theme" />
    </>
  )
  const screen = await render(pair('orders-theme', true))
  const [first, second] =
    screen.container.querySelectorAll<HTMLElement>('[data-qrl-grid]')
  expect(first.classList.contains('layout-only')).toBe(true)
  expect(first.classList.contains('orders-theme')).toBe(true)
  const menu = await openMenu(first)
  const positioner = menu.parentElement!.closest<HTMLElement>('.qrl-theme')!
  for (const node of [menu, positioner]) {
    expect(node.classList.contains('orders-theme')).toBe(true)
    expect(node.classList.contains('layout-only')).toBe(false)
    expect(node.style.width).not.toBe('517px')
    expect(node.style.marginLeft).not.toBe('11px')
    expect(node.style.getPropertyValue('--app-local')).toBe('')
    expect(node.style.getPropertyValue('--qrl-ref-neutral-50')).toBe('')
    expect(node.style.getPropertyValue('--qrl-comp-body-height')).toBe('')
    expect(node.style.getPropertyValue('--qrl-sys-accent')).toBe(
      'rgb(12, 34, 56)',
    )
  }
  expect(style(positioner).zIndex).toBe('2019')
  expect(style(menu).backgroundColor).toBe('rgb(22, 33, 44)')
  await screen.rerender(pair('orders-theme', false))
  await expect.poll(() => style(menu).backgroundColor).toBe('rgb(20, 40, 60)')
  expect(positioner.style.getPropertyValue('--qrl-comp-z-index-popup')).toBe('')
  await screen.rerender(pair('clients-theme', false))
  await expect.poll(() => style(menu).backgroundColor).toBe('rgb(70, 80, 90)')
  expect(document.querySelector('[role="menu"]')).toBe(menu)
  await closeMenu()
  const other = await openMenu(second)
  await screen.rerender(pair('orders-theme', true))
  expect(style(other).backgroundColor).toBe('rgb(70, 80, 90)')
  expect(other.style.getPropertyValue('--qrl-sys-accent')).toBe('')
  await closeMenu()
})

test('Подсказка пагинации получает тему и inline-токены на обоих уровнях портала', async () => {
  const screen = await render(
    <Grid
      themeClassName="orders-theme"
      style={{
        '--qrl-comp-tooltip-bg': 'rgb(33, 55, 66)',
        '--qrl-comp-z-index-tooltip': 2018,
      }}
    />,
  )
  await userEvent.hover(
    screen.container.querySelector<HTMLElement>('[data-page-action="next"]')!,
  )
  const popup = () =>
    document.querySelector<HTMLElement>('[data-tooltip-popup]')
  await expect.poll(popup, { timeout: 5000 }).not.toBeNull()
  const tip = popup()!
  const positioner = tip.parentElement!.closest<HTMLElement>('.qrl-theme')!
  expect(tip.classList.contains('orders-theme')).toBe(true)
  expect(positioner.classList.contains('orders-theme')).toBe(true)
  expect(style(positioner).zIndex).toBe('2018')
  expect(style(tip).backgroundColor).toBe('rgb(33, 55, 66)')
})

const composed = composeStories(themingStories)

test('DCMP27: смена палитры одной таблицы изолирована от открытого портала соседней', async () => {
  const { container } = await render(
    <>
      <ScopedGrid />
      <ScopedGrid />
    </>,
  )
  const [first, second] =
    container.querySelectorAll<HTMLElement>('[data-theme-probe]')
  second.classList.add('alternate')
  const firstHost = first.querySelector('[data-theme-host]')!
  const secondHost = second.querySelector('[data-theme-host]')!
  const firstMenu = await openMenu(first)
  expect(firstHost.contains(firstMenu)).toBe(true)
  expect(style(firstMenu).fontFamily).toContain('Georgia')
  expect(style(firstMenu).backgroundColor).toBe('rgb(233, 220, 210)')
  await closeMenu()

  const secondMenu = await openMenu(second)
  expect(secondHost.contains(secondMenu)).toBe(true)
  first.classList.add('alternate')
  const firstGrid = first.querySelector('[data-qrl-grid]')!
  expect(style(firstGrid).fontFamily).toBe('monospace')
  expect(style(secondMenu).fontFamily).toBe('monospace')
  expect(style(secondMenu).backgroundColor).toBe('rgb(210, 220, 233)')
  second.classList.remove('alternate')
  await expect.poll(() => style(secondMenu).fontFamily).toContain('Georgia')
  expect(style(secondMenu).backgroundColor).toBe('rgb(233, 220, 210)')
  expect(style(firstGrid).fontFamily).toBe('monospace')
  expect(style(firstGrid).getPropertyValue('--qrl-comp-popup-bg').trim()).toBe(
    'rgb(210, 220, 233)',
  )
  expect(secondHost.contains(secondMenu)).toBe(true)
  await closeMenu()
})

test('Use your app palette: все шаги меняют оформление одного экземпляра таблицы', async () => {
  const screen = await render(<composed.ThemingUseAppPalette />)
  const grid = () => screen.container.querySelector('[data-qrl-grid]')
  await expect.poll(grid).not.toBeNull()
  const first = grid()
  for (let step = 1; step <= 4; step++) {
    await guideNext(screen.container)
    expect(grid()).toBe(first)
  }
})

describe('Источник темы и её смена (ADR 0090)', () => {
  test('TM1: смена colorMode перекрашивает шапку, тело, футер, панель, закреплённые ячейки и флажки в одном кадре; текст не ниже AA', async () => {
    const screen = await mount({ colorMode: 'auto' })
    await expectSwitchInOneFrame(
      () => screen.rerender(<Scene colorMode="dark" />),
      'auto → dark',
    )
    await expectSwitchInOneFrame(
      () => screen.rerender(<Scene colorMode="auto" />),
      'dark → auto',
    )
  })

  test('TM2: смена .dark у предка перекрашивает грид в одном кадре — на <html> и на контейнере', async () => {
    await mount()
    await expectSwitchInOneFrame(
      () => document.documentElement.classList.add('dark'),
      '<html>.dark',
    )
    await expectSwitchInOneFrame(
      () => document.documentElement.classList.remove('dark'),
      'без .dark',
    )
    const scene = q('[data-testid="scene"]')
    await expectSwitchInOneFrame(
      () => scene.classList.add('dark'),
      'контейнер .dark',
    )
  })

  test('TM3: наведение строки, закреплённой ячейки и ячейки шапки по-прежнему переходит плавно', async () => {
    await mount()
    const watch = {
      row,
      pinnedCell,
      headCell: () => q('.data-grid__head-cell[data-column-id="b"]'),
    }
    // Строка и закреплённая ячейка — слоем состояния строки поверх фона (ADR 0126).
    const fill = (name: string, el: HTMLElement) =>
      name === 'headCell' ? style(el).backgroundColor : rowState(el)
    for (const [name, get] of Object.entries(watch)) {
      const initial = fill(name, get())
      await userEvent.hover(name === 'headCell' ? get() : plainCell())
      const seen: string[] = []
      for (let i = 0; i < 8; i++) {
        await frame()
        seen.push(fill(name, get()))
      }
      await settle()
      const final = fill(name, get())
      expect(final, `${name}: наведение меняет фон`).not.toBe(initial)
      expect(
        seen.some(color => color !== initial && color !== final),
        `${name}: промежуточные кадры ${seen.join(', ')}`,
      ).toBe(true)
      await userEvent.unhover(get())
      await settle()
    }
  })

  test('TM4: colorMode по умолчанию — auto: без класса на обёртке грид следует .dark предка', async () => {
    const screen = await mount()
    expect(wrapper().classList.contains('dark')).toBe(false)
    expect(wrapper().hasAttribute('data-qrl-color-mode')).toBe(false)
    expect(schemeOf(wrapper())).toBe('light')
    expect(isDarkSurface(textOf(plainCell()))).toBe(false)

    await screen.rerender(<Scene dark />)
    await settle()
    expect(wrapper().classList.contains('dark')).toBe(false)
    expect(schemeOf(wrapper())).toBe('dark')
    expect(isDarkSurface(textOf(plainCell()))).toBe(true)
  })

  test('TM5: colorMode="dark" на светлой странице берёт тёмные значения палитры приложения', async () => {
    await mount({ colorMode: 'dark' })
    const probe = document.createElement('div')
    probe.className = 'dark'
    document.body.append(probe)
    const appDarkFg = resolveColor(probe, 'var(--foreground)')
    const appDarkBg = resolveColor(probe, 'var(--background)')
    probe.remove()
    expect(schemeOf(wrapper())).toBe('dark')
    expect(resolveColor(wrapper(), 'var(--qrl-sys-fg)')).toBe(appDarkFg)
    expect(resolveColor(wrapper(), 'var(--qrl-sys-bg)')).toBe(appDarkBg)
  })

  test('TM6: colorMode="light" под тёмным предком — светлый на запасных значениях грида; на светлой странице — палитра приложения', async () => {
    await mount({ colorMode: 'light' })
    const appLightFg = resolveColor(document.body, 'var(--foreground)')
    expect(resolveColor(wrapper(), 'var(--qrl-sys-fg)')).toBe(appLightFg)

    document.documentElement.classList.add('dark')
    await settle()
    expect(schemeOf(wrapper())).toBe('light')
    expect(wrapper().getAttribute('data-qrl-color-mode')).toBe('light')
    expect(resolveColor(wrapper(), 'var(--qrl-sys-fg)')).toBe(
      resolveColor(wrapper(), 'var(--qrl-ref-neutral-950)'),
    )
    expect(resolveColor(wrapper(), 'var(--qrl-sys-surface)')).toBe(
      resolveColor(wrapper(), 'var(--qrl-ref-neutral-0)'),
    )
    expect(isDarkSurface(textOf(plainCell()))).toBe(false)
    // Рамка — из рычага линий: видимый тёмный тон, а не пустое значение.
    const border = toRgba(resolveColor(wrapper(), 'var(--qrl-sys-border)'))
    expect(border[3], 'рамка видна').toBeGreaterThan(0.05)
    expect(luminance(border), 'рамка — тон текста').toBeLessThan(0.2)
  })

  test('TM7: меню в портале открывается в теме грида при любом источнике', async () => {
    const cases: {
      name: string
      props: Parameters<typeof Scene>[0]
      html?: boolean
      dark: boolean
    }[] = [
      { name: 'проп dark', props: { colorMode: 'dark' }, dark: true },
      { name: '<html>.dark', props: {}, html: true, dark: true },
      { name: 'контейнер .dark', props: { dark: true }, dark: true },
      {
        name: 'light под <html>.dark',
        props: { colorMode: 'light' },
        html: true,
        dark: false,
      },
    ]
    for (const { name, props, html, dark } of cases) {
      document.documentElement.classList.toggle('dark', !!html)
      const screen = await mount(props)
      expect(schemeOf(wrapper()), `${name}: грид`).toBe(dark ? 'dark' : 'light')
      const menu = await openMenu()
      expect(schemeOf(menu), `${name}: меню`).toBe(dark ? 'dark' : 'light')
      expect(isDarkSurface(menu), `${name}: фон меню`).toBe(dark)
      await closeMenu()
      await screen.unmount()
    }
  })

  test('TM8: color-scheme обёртки, области прокрутки и портала следует теме грида', async () => {
    const screen = await mount()
    const container = () => q('.data-grid__container')
    expect(schemeOf(wrapper())).toBe('light')
    expect(schemeOf(container())).toBe('light')

    await screen.rerender(<Scene colorMode="dark" />)
    await settle()
    expect(schemeOf(wrapper())).toBe('dark')
    expect(schemeOf(container())).toBe('dark')
    const menu = await openMenu()
    const positioner = menu.parentElement!.closest<HTMLElement>(
      '.qrl-theme.data-grid-theme',
    )!
    expect(schemeOf(positioner)).toBe('dark')
    await closeMenu()
  })

  test('UIKB37: the grid keeps its existing portal selector alongside the UI theme', async () => {
    await mount()
    const menu = await openMenu()
    expect(menu.matches('.qrl-theme.data-grid-theme')).toBe(true)
    const positioner = menu.parentElement!.closest<HTMLElement>('.qrl-theme')!
    expect(positioner.classList.contains('data-grid-theme')).toBe(true)
    const rule = document.createElement('style')
    rule.textContent = '.data-grid-theme { --qrl-comp-z-index-popup: 2011 }'
    document.head.append(rule)
    try {
      expect(getComputedStyle(positioner).zIndex).toBe('2011')
    } finally {
      rule.remove()
      await closeMenu()
    }
  })

  test('TM9: грид предупреждает один раз, когда фон и текст не сходятся с его темой, и молчит, когда сходятся', async () => {
    __resetLogger()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const mismatch = () =>
      warn.mock.calls.filter(([message]) =>
        String(message).includes('does not match the grid color mode'),
      )
    try {
      const matching = await render(<Grid colorMode="dark" />)
      await settle()
      await matching.unmount()
      expect(mismatch(), 'палитра на .dark').toHaveLength(0)

      // Палитра приложения только на `html.dark`: у тёмного грида светлые роли.
      const light = {
        '--foreground': 'oklch(0.145 0 0)',
        '--background': 'oklch(1 0 0)',
      } as CSSProperties
      const first = await render(<Grid colorMode="dark" style={light} />)
      await settle()
      await first.unmount()
      const second = await render(<Grid colorMode="dark" style={light} />)
      await settle()
      await second.unmount()
      expect(mismatch(), 'светлая палитра в тёмном гриде').toHaveLength(1)
    } finally {
      warn.mockRestore()
    }
  })

  test('TM13: открытое меню перекрашивается в одном кадре при снятии .dark у предка и тогда, когда перерисовка темы порталов приходит позже кадров гашения', async () => {
    document.documentElement.classList.add('dark')
    const screen = await mount()
    const menu = await openMenu()
    const item = menu.querySelector<HTMLElement>('[role="menuitem"]')!
    const shot = () =>
      [menu, item]
        .map(el => `${style(el).backgroundColor} | ${style(el).color}`)
        .join(' / ')
    const before = shot()
    const frames: string[] = []
    // Перерисовку React ведёт задача планировщика через MessagePort: откладываем её.
    const post = MessagePort.prototype.postMessage
    MessagePort.prototype.postMessage = function (
      this: MessagePort,
      ...args: unknown[]
    ) {
      setTimeout(
        () => (post as (...a: unknown[]) => void).apply(this, args),
        120,
      )
    }
    try {
      document.documentElement.classList.remove('dark')
      for (const start = performance.now(); performance.now() - start < 300;) {
        await frame()
        frames.push(shot())
      }
    } finally {
      MessagePort.prototype.postMessage = post
    }
    await settle()
    const after = shot()
    expect(after).not.toEqual(before)
    expect(frames.filter(f => f !== before && f !== after)).toEqual([])
    await closeMenu()
    await screen.unmount()
  })

  test.skip('TM10: axe color-contrast без нарушений при каждом colorMode на светлой и тёмной странице', async () => {
    for (const html of [false, true]) {
      for (const colorMode of ['auto', 'light', 'dark'] as const) {
        document.documentElement.classList.toggle('dark', html)
        const screen = await mount({ colorMode })
        const { violations } = await axe.run(wrapper(), {
          runOnly: ['color-contrast'],
        })
        expect(
          violations.flatMap(v => v.nodes.map(n => n.target.join(' '))),
          `${colorMode}, страница ${html ? 'тёмная' : 'светлая'}`,
        ).toEqual([])
        await screen.unmount()
      }
    }
  })
})

test('DCMP31: один адаптер в двух таблицах следует палитре экземпляра для выбора и фокуса', async () => {
  const adapters = { Checkbox: ProductCheckbox }
  const fixture = (tone: string, ring: string) => (
    <Grid
      components={adapters}
      style={
        {
          '--qrl-comp-checkbox-checked-bg': tone,
          '--qrl-comp-focus-ring': ring,
        } as CSSProperties
      }
    />
  )
  const pair = (tone: string, ring: string) => (
    <div>
      <style>{`
        [data-adapter="product"]:checked { background: var(--qrl-comp-checkbox-checked-bg); }
        [data-adapter="product"]:focus { outline: 2px solid var(--qrl-comp-focus-ring); }
      `}</style>
      {fixture(tone, ring)}
      {fixture('rgb(50, 60, 70)', 'rgb(80, 90, 100)')}
    </div>
  )
  const screen = await render(pair('rgb(10, 20, 30)', 'rgb(40, 50, 60)'))
  await expect
    .poll(
      () =>
        screen.container.querySelectorAll(
          '.data-grid__head input[data-adapter="product"]',
        ).length,
    )
    .toBe(2)
  const [left, right] = Array.from(
    screen.container.querySelectorAll<HTMLInputElement>(
      '.data-grid__head input[data-adapter="product"]',
    ),
  ) as [HTMLInputElement, HTMLInputElement]
  await userEvent.click(left)
  await userEvent.click(right)
  const colors = async (el: HTMLInputElement, fill: string, ring: string) => {
    el.focus()
    expect(el).toBe(document.activeElement)
    expect(el.checked).toBe(true)
    await expect.poll(() => style(el).backgroundColor).toBe(fill)
    expect(style(el).outlineColor).toBe(ring)
  }
  await colors(left, 'rgb(10, 20, 30)', 'rgb(40, 50, 60)')
  await colors(right, 'rgb(50, 60, 70)', 'rgb(80, 90, 100)')
  await screen.rerender(pair('rgb(91, 62, 33)', 'rgb(13, 24, 35)'))
  await colors(left, 'rgb(91, 62, 33)', 'rgb(13, 24, 35)')
  await colors(right, 'rgb(50, 60, 70)', 'rgb(80, 90, 100)')
})

test('Подсказка пагинации открывается в контейнере экземпляра и использует его шрифт', async () => {
  const screen = await render(<ScopedGrid />)
  const button = screen.container.querySelector<HTMLElement>(
    '[data-page-action="next"]',
  )!
  await userEvent.hover(button)
  const popup = () =>
    screen.container.querySelector<HTMLElement>(
      '[data-theme-host] [data-tooltip-popup]',
    )
  await expect.poll(popup).not.toBeNull()
  expect(style(popup()!).fontFamily).toContain('Georgia')
  screen.container
    .querySelector('[data-theme-probe]')!
    .classList.add('alternate')
  await expect.poll(() => style(popup()!).fontFamily).toBe('monospace')
})

test('В forced-colors меню экземпляра использует системный цвет поверхности', async ({
  skip,
}) => {
  skip(server.browser === 'webkit', 'WebKit не поддерживает forced-colors')
  await commands.forcedColors(true)
  try {
    const screen = await render(<ScopedGrid />)
    const menu = await openMenu()
    expect(
      screen.container.querySelector('[data-theme-host]')!.contains(menu),
    ).toBe(true)
    const reference = document.createElement('span')
    reference.style.backgroundColor = 'Canvas'
    menu.appendChild(reference)
    expect(style(menu).backgroundColor).toBe(style(reference).backgroundColor)
    await closeMenu()
  } finally {
    await commands.forcedColors(false)
  }
})

test.each(['light', 'dark'] as const)(
  'Токены таблицы и плавающих контролов экземпляра, %s',
  async colorMode => {
    const screen = await render(<ScopedGrid colorMode={colorMode} />)
    const color = async (selector: string, property: string, target: string) =>
      expect
        .poll(() => {
          const element = screen.container.querySelector(selector)
          return element && style(element).getPropertyValue(property)
        })
        .toBe(target)
    await color('.data-grid__head', 'background-color', 'rgb(170, 213, 249)')
    await color(
      '.data-grid__body-row:not([data-row-odd="true"])',
      'background-color',
      'rgb(213, 232, 246)',
    )
    await color('.data-grid__footer', 'background-color', 'rgb(170, 213, 249)')
    const menu = await openMenu()
    expect(style(menu).color).toBe('rgb(66, 24, 79)')
    expect(style(menu).backgroundColor).toBe('rgb(233, 220, 210)')
    await closeMenu()
    await userEvent.hover(
      screen.container.querySelector<HTMLElement>('[data-page-action="next"]')!,
    )
    await color(
      '[data-theme-host] [data-tooltip-popup]',
      'background-color',
      'rgb(41, 53, 66)',
    )
    await color(
      '[data-theme-host] [data-tooltip-popup]',
      'color',
      'rgb(233, 240, 244)',
    )
  },
)
