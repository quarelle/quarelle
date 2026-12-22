import { contrastChecks } from '../../../../../examples/storybook/shared/__tests__/contrastChecks'
import { renderHeaderButtons } from './header-buttons-helpers'
import axe from 'axe-core'
import { Toolbar } from '@base-ui/react/toolbar'
import { commands, server, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { afterEach, describe, expect, test } from 'vitest'

import { useCreateTable, DataGrid } from '@quarelle/core'
import { columnFiltering, columnVisibility } from '@quarelle/plugins'
import { composed } from '../stories'
import { IconButton, type IconButtonProps } from '@quarelle/ui'
import { ToolbarButton } from '../../../../../libs/grid/rendering/src/controls/ToolbarButton'
import { SvgIcon } from '../../../../../libs/grid/rendering/src/icons'
import { UiCanvas } from '../../../../../examples/storybook/shared/__mocks__/UiCanvas'
import { humanClick } from '../helpers'
import {
  AXE_OPTIONS,
  contrast,
  inBothThemes,
  toRgba,
} from '../../../../../examples/storybook/shared/__tests__/visual/a11y-helpers'
import { waitForGrid } from './core-helpers'
import { openColumnsMenu } from '../viewSettings'

// Включённое состояние кнопок (ADR 0129, AV1–AV3, AV5–AV7, AV10, AV12): бабл в базе
// `IconButton` — точка, число `count`, свой значок, уход в последнем виде; ожидание и отказ
// главнее бабла. Место
// бабла — FB8–FB9 (ADR 0136).
// AV4, AV8–AV9 — модульный `activeState.dom`, AV11 — перф в `scroll`.

const fc = commands as unknown as {
  forcedColors: (active: boolean) => Promise<void>
  reducedMotion: (reduce: boolean) => Promise<void>
}

afterEach(() => document.documentElement.classList.remove('dark'))

/** Системный цвет палитры, как его отдаёт браузер. */
const systemColor = (name: string) => {
  const probe = document.createElement('span')
  probe.style.color = name
  document.body.append(probe)
  const value = toRgba(getComputedStyle(probe).color)
  probe.remove()
  return value
}

const settle = () =>
  document
    .getAnimations()
    .filter(a => a.effect?.getTiming().iterations !== Infinity)
    .forEach(a => a.finish())

const kit = () =>
  document.querySelector<HTMLButtonElement>('[data-testid="kit"]')!
const bubbleOf = (el: Element) =>
  el.querySelector<HTMLElement>('[data-active-indicator]')
const shown = (el: Element) => {
  settle()
  const bubble = bubbleOf(el)
  return !!bubble && getComputedStyle(bubble).opacity === '1'
}
const tokenColor = (token: string) => {
  const probe = document.createElement('span')
  probe.style.backgroundColor = `var(${token})`
  document.querySelector('.qrl-theme')!.append(probe)
  const color = getComputedStyle(probe).backgroundColor
  probe.remove()
  return color
}
const box = (el: Element) => el.getBoundingClientRect()

const Kit = (props: Partial<IconButtonProps>) => (
  <UiCanvas>
    <IconButton label="Filter" data-testid="kit" {...props}>
      <SvgIcon width={16} height={16} data-testid="base-icon" />
    </IconButton>
  </UiCanvas>
)

describe('Включённое состояние кнопок (ADR 0129)', () => {
  test('AV1: IconButton с active — цвет --qrl-comp-control-active-color и бабл-точка --qrl-comp-active-indicator в правом верхнем углу; размер кнопки не меняется, точка появляется и исчезает через токены движения; пока кнопка ждёт ответа, бабла нет, после успеха он возвращается', async () => {
    const screen = await render(<Kit active={false} />)
    const rest = box(kit())
    expect(bubbleOf(kit())).not.toBeNull()
    expect(shown(kit())).toBe(false)

    await screen.rerender(<Kit active />)
    expect(shown(kit())).toBe(true)
    expect(getComputedStyle(kit()).color).toBe(
      tokenColor('--qrl-comp-control-active-color'),
    )
    const dot = bubbleOf(kit())!
    expect(getComputedStyle(dot).backgroundColor).toBe(
      tokenColor('--qrl-comp-active-indicator'),
    )
    const now = box(kit())
    expect([now.width, now.height]).toEqual([rest.width, rest.height])
    const mark = box(dot)
    expect(mark.right).toBeLessThanOrEqual(now.right)
    expect(mark.top).toBeGreaterThanOrEqual(now.top)
    expect(mark.left + mark.width / 2).toBeGreaterThan(now.left + now.width / 2)
    expect(mark.top + mark.height / 2).toBeLessThan(now.top + now.height / 2)

    const duration = getComputedStyle(document.querySelector('.qrl-theme')!)
      .getPropertyValue('--qrl-comp-motion-duration')
      .trim()
    const motion = getComputedStyle(dot)
    expect(motion.transitionProperty).toBe('opacity, transform')
    expect(motion.transitionDuration.split(', ')).toEqual([
      `${parseFloat(duration) / 1000}s`,
      `${parseFloat(duration) / 1000}s`,
    ])

    await screen.rerender(<Kit active pending />)
    expect(shown(kit()), 'ожидание').toBe(false)
    await screen.rerender(<Kit active pending={false} />)
    await expect
      .poll(() => shown(kit()), { timeout: 3000, message: 'успех' })
      .toBe(true)
    await screen.unmount()
  })

  test('AV2: у включённой кнопки с count > 0 бабл показывает число и растёт под него; привязан к углу иконки, как номер приоритета мультисортировки, размер кнопки и раскладка не меняются; числа больше 99 — «99+»; без active числа нет', async () => {
    const screen = await render(<Kit active count={3} />)
    const bubble = () => bubbleOf(kit())!
    expect(shown(kit())).toBe(true)
    expect(bubble().textContent).toBe('3')
    expect(box(bubble()).height).toBeGreaterThan(6)
    const button = box(kit())
    expect([button.width, button.height]).toEqual([32, 32])
    expect(box(bubble()).right).toBeGreaterThan(button.right)
    expect(box(bubble()).top).toBeLessThan(button.top)
    const kitOffset = indicatorOffset(kit())

    // Так же стоит номер приоритета мультисортировки.
    await screen.unmount()
    const sort = await renderHeaderButtons()
    const [first, second] = await sort.sortByBoth()
    settle()
    expect(bubbleOf(first)?.textContent).toBe('1')
    expect(bubbleOf(second)?.textContent).toBe('2')
    const [dx, dy] = indicatorOffset(first)
    expect(dx).toBeCloseTo(kitOffset[0]!, 0)
    expect(dy).toBeCloseTo(kitOffset[1]!, 0)
    await sort.screen.unmount()

    const again = await render(<Kit active count={150} />)
    expect(bubble().textContent).toBe('99+')
    await again.rerender(<Kit active={false} count={3} />)
    expect(shown(kit()), 'без active').toBe(false)
    await again.unmount()
  })

  test('AV12: уходящий бабл гаснет в последнем показанном виде — число, тон, размер и место не меняются, пока он гаснет, даже если count или draft сменились вместе с active; появившийся бабл сразу в новом виде', async () => {
    const look = () => {
      const bubble = bubbleOf(kit())!
      return {
        text: bubble.textContent,
        place: [
          bubble.offsetLeft,
          bubble.offsetTop,
          bubble.offsetWidth,
          bubble.offsetHeight,
        ],
        tone: getComputedStyle(bubble).backgroundColor,
      }
    }
    const shownBefore = async (props: Partial<IconButtonProps>) => {
      await screen.rerender(<Kit {...props} />)
      settle()
      return look()
    }
    const screen = await render(<Kit active count={3} />)
    const counted = await shownBefore({ active: true, count: 3 })
    expect(counted.text).toBe('3')
    // Последний фильтр снят: `active` и `count` уходят вместе.
    await screen.rerender(<Kit active={false} count={0} />)
    expect(bubbleOf(kit())!.dataset.shown).toBe('false')
    expect(look(), 'число гаснет на месте').toEqual(counted)
    expect(shown(kit())).toBe(false)
    // Погасший бабл — снова в текущем виде: число не держится до следующего показа.
    await expect.poll(() => look().text, { message: 'после ухода' }).toBe('')

    // Появившийся — сразу в новом виде: точка, без прежнего числа.
    await screen.rerender(<Kit active />)
    expect(look().text).toBe('')
    expect(look().place[2]).toBeLessThan(counted.place[2]!)

    const drafted = await shownBefore({ active: false, draft: true })
    expect(drafted.tone).toBe(tokenColor('--qrl-comp-draft-color'))
    await screen.rerender(<Kit active={false} draft={false} />)
    expect(look(), 'точка несохранённого гаснет своим тоном').toEqual(drafted)

    // Смена настроек движения посреди ухода отменяет CSS-переход без transitionend.
    await shownBefore({ active: true, count: 3 })
    const bubble = bubbleOf(kit())!
    bubble.style.transitionDuration = '5s'
    await screen.rerender(<Kit active={false} count={0} />)
    await expect
      .poll(() =>
        bubble
          .getAnimations()
          .some(
            animation =>
              animation.playState === 'running' &&
              typeof animation.currentTime === 'number' &&
              animation.currentTime > 0,
          ),
      )
      .toBe(true)
    expect(look().text).toBe('3')
    bubble.style.transitionProperty = 'none'
    await expect.poll(() => look().text).toBe('')
    await screen.unmount()
  })

  test('AV3: activeIcon заменяет значок у включённой кнопки, бабл остаётся; indicator={false} убирает бабл, цвет значка остаётся', async () => {
    const custom = <SvgIcon width={16} height={16} data-testid="active-icon" />
    const icons = () => ({
      base: kit().querySelector('[data-testid="base-icon"]'),
      custom: kit().querySelector('[data-testid="active-icon"]'),
    })
    const screen = await render(<Kit active={false} activeIcon={custom} />)
    expect(icons().base).not.toBeNull()
    expect(icons().custom).toBeNull()

    await screen.rerender(<Kit active activeIcon={custom} />)
    expect(icons().base).toBeNull()
    expect(icons().custom).not.toBeNull()
    expect(shown(kit())).toBe(true)

    await screen.rerender(<Kit active indicator={false} />)
    expect(shown(kit())).toBe(false)
    expect(getComputedStyle(kit()).color).toBe(
      tokenColor('--qrl-comp-control-active-color'),
    )
    await screen.unmount()
  })

  test('AV5: производные кнопки рисуют знак через базу — ToolbarButton и IconButton принимают active, count, activeIcon и indicator; действия заголовка используют состояние колонок; «Колонки» и «Фильтры» показывают счётчик через count', async () => {
    const icon = <SvgIcon width={16} height={16} />
    const primitives = await render(
      <UiCanvas>
        <Toolbar.Root>
          <ToolbarButton
            label="Columns, 2 hidden"
            icon={icon}
            active
            count={2}
            data-testid="toolbar"
          />
        </Toolbar.Root>
        <IconButton
          label="Note, set"
          active
          activeIcon={<svg data-testid="cell-active-icon" />}
          data-testid="cell"
        >
          icon
        </IconButton>
        <IconButton
          variant="overlay"
          label="Flags, 4"
          active
          count={4}
          data-testid="row"
        >
          {icon}
        </IconButton>
        <IconButton
          variant="overlay"
          label="Flags, set"
          active
          indicator={false}
          data-testid="row-plain"
        >
          {icon}
        </IconButton>
      </UiCanvas>,
    )
    const byId = (id: string) =>
      document.querySelector<HTMLButtonElement>(`[data-testid="${id}"]`)!
    for (const id of ['toolbar', 'cell', 'row']) {
      expect(shown(byId(id)), id).toBe(true)
    }
    expect(shown(byId('row-plain'))).toBe(false)
    expect(bubbleOf(byId('toolbar'))!.textContent).toBe('2')
    expect(bubbleOf(byId('row'))!.textContent).toBe('4')
    expect(
      byId('cell').querySelector('[data-testid="cell-active-icon"]'),
    ).not.toBeNull()
    await primitives.unmount()
    const actions = await renderHeaderButtons()
    const sorted = await actions.sortByBoth()
    for (const action of sorted) expect(shown(action)).toBe(true)
    await actions.screen.unmount()

    // Настоящий тулбар: счётчики — бабл базы у иконки.
    const Grid = () => {
      const table = useCreateTable({
        columns: [
          { id: 'name', accessorKey: 'name', header: 'Name' },
          { id: 'city', accessorKey: 'city', header: 'City' },
        ] as never,
        data: [
          { id: '1', name: 'Alice', city: 'Rome' },
          { id: '2', name: 'Bob', city: 'Paris' },
        ],
        getRowId: (row: { id: string }) => row.id,
        plugins: [
          columnVisibility(),
          columnFiltering({
            initialColumnFilters: [
              { id: 'name', value: { operator: 'contains', value: 'a' } },
              { id: 'city', value: { operator: 'contains', value: 'r' } },
            ] as never,
          }),
        ] as never,
      })
      return (
        <div style={{ width: 600, height: 300 }}>
          <DataGrid table={table as never} />
        </div>
      )
    }
    await render(<Grid />)
    await waitForGrid()
    // Счётчик «Настроек вида» — число включённых разделов (ADR 0215): фильтр, затем и колонки.
    const settings = () => byId('view-settings-button')
    // Тулбар — ленивый модуль (ADR 0046, PB6).
    await expect
      .poll(() => settings() && bubbleOf(settings())?.dataset.count)
      .toBe('1')
    expect(shown(settings())).toBe(true)
    expect(box(bubbleOf(settings())!).right).toBeGreaterThan(
      box(settings()).right,
    )

    const menu = await openColumnsMenu({ click: humanClick })
    await userEvent.click(
      menu.querySelector<HTMLElement>(
        '[data-column-id="city"] [role="checkbox"]',
      )!,
    )
    await userEvent.keyboard('{Escape}')
    await expect
      .poll(() => bubbleOf(settings())?.getAttribute('data-count'))
      .toBe('2')
    expect(shown(settings())).toBe(true)
  })

  test('AV6: раскрытие ветки меняет aria-expanded и поворачивает шеврон без индикатора активности', async () => {
    const screen = await render(<composed.RowExpandingPlayground />)
    const toggle = () =>
      screen.container.querySelector<HTMLButtonElement>(
        '.data-grid__body-row .row-expand-button',
      )!
    await expect
      .poll(() => toggle()?.getAttribute('aria-expanded'))
      .toBe('false')
    const transform = () =>
      getComputedStyle(toggle().querySelector('svg')!).transform
    const before = transform()
    await humanClick(toggle())
    await expect.poll(() => toggle().getAttribute('aria-expanded')).toBe('true')
    settle()
    expect(transform()).not.toBe(before)
    expect(bubbleOf(toggle())).toBeNull()
    await screen.unmount()
  })

  test('AV10: бабл-точка, число и свой значок: forced-colors и axe с color-contrast в обеих темах', async () => {
    const Buttons = () => (
      <UiCanvas>
        <IconButton label="Filter, set" active data-testid="dot">
          <SvgIcon width={16} height={16} />
        </IconButton>
        <IconButton label="Filters, 3" active count={3} data-testid="count">
          <SvgIcon width={16} height={16} />
        </IconButton>
        <IconButton
          label="Locked"
          active
          activeIcon={<SvgIcon width={16} height={16} />}
          data-testid="icon"
        >
          <SvgIcon width={16} height={16} />
        </IconButton>
      </UiCanvas>
    )
    await render(<Buttons />)
    const byId = (id: string) =>
      document.querySelector<HTMLElement>(`[data-testid="${id}"]`)!
    const canvas = () => document.querySelector<HTMLElement>('.qrl-theme')!
    const options = {
      ...AXE_OPTIONS,
      rules: {
        ...AXE_OPTIONS.rules,
        'color-contrast': { enabled: contrastChecks },
      },
    }
    const check = async (mode: string) => {
      settle()
      if (contrastChecks) {
        const background = toRgba(getComputedStyle(byId('dot')).backgroundColor)
        const surface = background[3]
          ? background
          : toRgba(getComputedStyle(canvas()).backgroundColor)
        // В forced-colors цвета задаёт палитра системы: бабл `Canvas` на кнопке `Highlight`
        // не контрастнее этой пары палитры (у эмуляции Firefox — 2,94:1).
        const need =
          mode === 'forced-colors'
            ? Math.min(
                3,
                contrast(systemColor('Highlight'), systemColor('Canvas')),
              )
            : 3
        for (const id of ['dot', 'icon']) {
          const dot = bubbleOf(byId(id))!
          expect(
            contrast(toRgba(getComputedStyle(dot).backgroundColor), surface),
            `${mode}: ${id}`,
          ).toBeGreaterThanOrEqual(need)
        }
        const number = getComputedStyle(bubbleOf(byId('count'))!)
        expect(
          contrast(toRgba(number.color), toRgba(number.backgroundColor)),
          `${mode}: число`,
        ).toBeGreaterThanOrEqual(4.5)
      }
      expect((await axe.run(canvas(), options)).violations, mode).toEqual([])
    }
    await inBothThemes(() =>
      check(
        document.documentElement.classList.contains('dark') ? 'dark' : 'light',
      ),
    )
    if (server.browser !== 'webkit') {
      await fc.forcedColors(true)
      try {
        await check('forced-colors')
      } finally {
        await fc.forcedColors(false)
      }
    }
  })
})

// Проверяем результат раскладки относительно настоящего SVG, независимо от размеров кнопки.
const indicatorOffset = (button: HTMLElement) => {
  const icon = box(button.querySelector('svg')!)
  const mark = box(bubbleOf(button)!)
  return [mark.left - icon.right, mark.bottom - icon.top]
}

const appearances = (['ghost', 'overlay'] as const).flatMap(variant =>
  (['circle', 'square'] as const).flatMap(shape =>
    (['default', 'compact'] as const).map(size => ({ variant, shape, size })),
  ),
)

describe('Положение Bubble относительно иконки (ADR 0253)', () => {
  test('FB8: точка активности и черновика привязана к углу иконки во всех вариантах', async () => {
    const screen = await render(<Kit active />)
    for (const props of appearances) {
      for (const state of [{ active: true }, { draft: true }]) {
        await screen.rerender(<Kit {...props} {...state} />)
        settle()
        expect(shown(kit())).toBe(true)
        expect(box(kit().querySelector('svg')!).width).toBe(
          props.size === 'compact' ? 14 : 16,
        )
        expect(indicatorOffset(kit())).toEqual([0, 0])
      }
    }
    await screen.rerender(<Kit size="compact" active />)
    kit().style.setProperty('--qrl-comp-button-icon-size-compact', '20px')
    expect(box(kit().querySelector('svg')!).width).toBe(20)
    expect(indicatorOffset(kit())).toEqual([0, 0])
    kit().style.setProperty('--qrl-comp-indicator-inset', '4px')
    expect(indicatorOffset(kit())).toEqual([-4, 4])
  })

  test('FB9: счётчик растёт вправо от угла иконки без смещения кнопки', async () => {
    const screen = await render(<Kit />)
    for (const props of appearances) {
      await screen.rerender(<Kit {...props} />)
      const plain = box(kit())
      for (const count of [3, 42, 100]) {
        await screen.rerender(<Kit {...props} active count={count} />)
        settle()
        expect(indicatorOffset(kit())).toEqual([-1, 2])
        expect(box(kit()).toJSON()).toEqual(plain.toJSON())
      }
    }
    await screen.rerender(<Kit size="compact" active count={100} />)
    kit().style.setProperty('--qrl-comp-button-icon-size-compact', '12px')
    expect(indicatorOffset(kit())).toEqual([-1, 2])
    kit().style.setProperty('--qrl-comp-indicator-count-offset', '1px -2px')
    expect(indicatorOffset(kit())).toEqual([1, -2])
  })
})
