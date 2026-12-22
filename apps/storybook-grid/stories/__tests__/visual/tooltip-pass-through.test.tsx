import { composeStories } from '@storybook/react-vite'
import * as errors from '../../DataGrid.Cells.Errors.stories'
import { commands, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { describe, expect, test } from 'vitest'

import { humanClick, revealCellButtons } from '../helpers'
import { composed, rowMenuArgs } from '../stories'

// TP1–TP2: в плотной группе без свободной стороны указатель проходит насквозь.

interface Point {
  x: number
  y: number
}

const pointer = commands as unknown as {
  realMouseMove: (from: Point, to: Point, steps?: number) => Promise<void>
}

const tooltip = () =>
  document.querySelector<HTMLElement>(
    '[data-side][data-open]:not([data-starting-style])',
  )

const center = (element: Element): Point => {
  const box = element.getBoundingClientRect()
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
}

/** Наведение на триггер открывает подсказку; возвращает её центр. */
const openTooltip = async (trigger: HTMLElement) => {
  await userEvent.hover(trigger)
  await expect.poll(tooltip, { timeout: 3000 }).toBeTruthy()
  return center(tooltip()!)
}

const expandToggle = async () => {
  await render(<composed.RowExpandingPlayground enableColumnSorting />)
  const toggles = () => [
    ...document.querySelectorAll<HTMLElement>('.row-expand-button'),
  ]
  await expect.poll(() => toggles().length).toBeGreaterThan(1)
  return toggles()[1]!
}

const inlineButton = async () => {
  await render(
    <composed.RowActionsPlayground
      {...rowMenuArgs}
      enableRowActionMenu={false}
      enableColumnSorting
    />,
  )
  const buttons = () =>
    document.querySelectorAll<HTMLElement>(
      '.data-grid__body-row .row__button button',
    )
  await expect.poll(() => buttons().length).toBeGreaterThan(4)
  return buttons()[4]!
}
describe('Подсказки насквозь', () => {
  test('TP1: открытая подсказка без overflowOnly (команда строки, кнопка заголовка) не перехватывает указатель — в её точке элемент под ней', async () => {
    const toggle = await inlineButton()
    let at = await openTooltip(toggle)
    const hit = document.elementFromPoint(at.x, at.y)
    expect(hit).not.toBeNull()
    expect(tooltip()!.contains(hit)).toBe(false)
    expect(hit!.closest('.data-grid__body-row')).not.toBeNull()
    await userEvent.hover(document.body)
    await expect.poll(tooltip).toBeNull()

    const sort = await headerButton()
    const { x, y } = center(sort)
    const settings = document.querySelector<HTMLElement>(
      '[role="toolbar"] button',
    )!
    const below = document.querySelector<HTMLElement>(
      '.data-grid__body-row .row__button button',
    )!
    for (const [button, offset] of [
      [settings, -34],
      [below, 34],
    ] as const) {
      const from = center(button)
      button.style.translate = `${x - from.x}px ${y + offset - from.y}px`
    }
    at = await openTooltip(sort)
    await expect
      .poll(() => getComputedStyle(hint()!).pointerEvents)
      .toBe('none')
    expect(tooltip()!.contains(document.elementFromPoint(at.x, at.y))).toBe(
      false,
    )
  })

  test('TP2: указатель, перешедший с триггера на подсказку без overflowOnly, её закрывает, наведение достаётся элементу под ней', async () => {
    const toggle = await inlineButton()
    const at = await openTooltip(toggle)
    const shown = tooltip()!
    await pointer.realMouseMove(center(toggle), at, 4)
    const under = document.elementFromPoint(at.x, at.y)!
    expect(under.matches(':hover')).toBe(true)
    await new Promise(resolve => setTimeout(resolve, 500))
    // Под подсказкой может оказаться другой триггер — открытой будет уже его подсказка.
    expect(shown.isConnected && shown.hasAttribute('data-open')).toBe(false)
    await userEvent.hover(document.body)
  })
})

const hint = () =>
  document.querySelector<HTMLElement>('[data-tooltip-popup][data-open]')
const readHint = async (
  button: () => HTMLElement,
  side: 'right' | 'left' | 'top' | 'bottom',
) => {
  await userEvent.hover(button())
  await expect.poll(() => hint()?.dataset.side, { timeout: 3000 }).toBe(side)
  const panel = hint()!
  await expect.poll(() => getComputedStyle(panel).opacity).toBe('1')
  const box = panel.getBoundingClientRect()
  const source = button().getBoundingClientRect()
  if (side === 'right') expect(box.left).toBeGreaterThan(source.right)
  else if (side === 'left') expect(box.right).toBeLessThan(source.left)
  else if (side === 'top') expect(box.bottom).toBeLessThan(source.top)
  else expect(box.top).toBeGreaterThan(source.bottom)
  await pointer.realMouseMove(center(button()), center(panel), 5)
  await new Promise(resolve => setTimeout(resolve, 300))
  expect(hint()).toBe(panel)
  expect(panel.matches(':hover')).toBe(true)
  expect(getComputedStyle(panel).userSelect).toBe('text')
}
test('RHT1: раскрытие строки справа, Escape и клик по соседней строке', async () => {
  const trigger = await expandToggle()
  const above = document.querySelector<HTMLElement>('.row-expand-button')!
  await readHint(() => trigger, 'right')
  await userEvent.keyboard('{Escape}')
  await expect.poll(hint).toBeNull()
  await userEvent.hover(trigger)
  await expect.poll(hint).toBeTruthy()
  const expanded = above.getAttribute('aria-expanded')
  await humanClick(above)
  await expect
    .poll(() => above.getAttribute('aria-expanded'))
    .not.toBe(expanded)
})
test('RHT2: меню строки слева, кнопка остаётся при чтении, открытое меню скрывает подсказку', async () => {
  await render(<composed.RowActionsPlayground {...rowMenuArgs} />)
  const button = () =>
    document.querySelectorAll<HTMLElement>('[data-action-menu="row"]')[1]!
  await expect.poll(button).toBeTruthy()
  await readHint(button, 'left')
  expect(button().querySelector('svg')).toBeTruthy()
  expect(button().closest('.row__button--hidden')).toBeNull()
  await humanClick(button())
  await expect.poll(() => document.querySelector('[role=menu]')).toBeTruthy()
  await expect.poll(hint).toBeNull()
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => document.querySelector('[role=menu]')).toBeNull()
  await expect.poll(() => hint()?.dataset.side).toBe('left')
  expect(document.activeElement).toBe(button())
  await userEvent.keyboard('{Escape}')
  await expect.poll(hint).toBeNull()
})

test('RHT3: закреплённая шапка закрывает подсказку только после полного перекрытия кнопки', async () => {
  await render(
    <composed.RowExpandingPlayground
      height="250"
      maxHeight="250"
      containerHeight="300"
    />,
  )
  const buttons = () =>
    document.querySelectorAll<HTMLElement>('.row-expand-button')
  await expect.poll(() => buttons().length).toBeGreaterThan(1)
  const button = buttons()[0]!
  const grid = button.closest<HTMLElement>('.data-grid__container')!
  const head = grid.querySelector<HTMLElement>('.data-grid__head')!
  await readHint(() => button, 'right')
  const untilCovered =
    button.getBoundingClientRect().bottom - head.getBoundingClientRect().bottom
  grid.scrollTop = untilCovered - 5
  await new Promise(resolve => setTimeout(resolve, 80))
  expect(hint()).toBeTruthy()
  grid.scrollTop = untilCovered + 2
  expect(grid.scrollTop).toBeGreaterThanOrEqual(untilCovered)
  await expect
    .poll(() => button.getBoundingClientRect().bottom)
    .toBeLessThanOrEqual(head.getBoundingClientRect().bottom)
  await expect.poll(hint).toBeNull()
  expect(grid.scrollTop).toBeCloseTo(untilCovered + 2, 0)
})
async function group(height: number) {
  await render(
    <composed.RowActionsPlayground
      {...rowMenuArgs}
      enableRowActionMenu={false}
      dataCount={4}
      height="410"
      maxHeight="410"
      containerHeight="460"
      rowHeight={height}
    />,
  )
  const copy = () =>
    document.querySelectorAll<HTMLButtonElement>(
      '.data-grid__body-row [data-action-id="duplicate"]',
    )
  await expect.poll(() => copy().length).toBe(4)
  return (i: number) => copy()[i]!
}

test('RHT4: свободная сторона сверху, у последней строки снизу, удержание значка и Escape', async () => {
  const button = await group(40)
  for (const [index, side] of [
    [0, 'top'],
    [3, 'bottom'],
  ] as const) {
    await readHint(() => button(index), side)
    expect(button(index).querySelector('svg')).toBeTruthy()
    await userEvent.keyboard('{Escape}')
    await expect.poll(hint).toBeNull()
  }
})

test('RHT5: при нехватке места нажатие проходит к кнопке соседней строки', async () => {
  const button = await group(40)
  await openTooltip(button(2))
  const above = button(1)
  const at = center(above)
  const panel = hint()!.getBoundingClientRect()
  expect(panel.top).toBeLessThan(at.y)
  expect(panel.bottom).toBeGreaterThan(at.y)
  expect(document.elementFromPoint(at.x, at.y)?.closest('button')).toBe(above)
  await humanClick(above)
  expect(document.activeElement).toBe(above)
})

test('RHT6: в высокой строке верх доступен до переноса текста и после возврата к одной строке', async () => {
  const button = await group(64)
  await readHint(() => button(2), 'top')
  const panel = hint()!
  const selectable = () => getComputedStyle(panel).pointerEvents !== 'none'
  panel.style.maxWidth = '44px'
  await expect.poll(selectable).toBe(false)
  panel.style.removeProperty('max-width')
  await expect.poll(selectable).toBe(true)
})

async function headerButton() {
  const cell = document.querySelector<HTMLElement>(
    '.data-grid__head-cell[data-column-id="country"]',
  )!
  await revealCellButtons(cell)
  return cell.querySelector<HTMLElement>('button[data-action-id]')!
}

test('HHT1: переход к тексту сохраняет положение кнопки до Escape', async () => {
  await inlineButton()
  const button = await headerButton()
  const before = center(button)
  await readHint(() => button, 'top')
  expect(center(button)).toEqual(before)
  await userEvent.keyboard('{Escape}')
  await expect.poll(hint).toBeNull()
})

test('HHT2: сдвиг обходит настройки, после освобождения места панель возвращается к центру', async () => {
  await inlineButton()
  const button = await headerButton()
  const settings = document.querySelector<HTMLElement>(
    '[role="toolbar"] button',
  )!
  const { x, y } = center(button)
  const from = center(settings)
  settings.style.translate = `${x + 36 - from.x}px ${y - 40 - from.y}px`
  await openTooltip(button)
  await expect
    .poll(() => hint()!.getBoundingClientRect().right)
    .toBeLessThanOrEqual(settings.getBoundingClientRect().left)
  expect(getComputedStyle(hint()!).pointerEvents).not.toBe('none')
  settings.style.translate = ''
  window.dispatchEvent(new Event('resize'))
  await expect.poll(() => Math.abs(center(hint()!).x - x)).toBeLessThan(2)
})

test('HHT3: когда над кнопкой настройки, свободный низ доступен для чтения', async () => {
  await inlineButton()
  const button = await headerButton()
  const settings = document.querySelector<HTMLElement>(
    '[role="toolbar"] button',
  )!
  const { x, y } = center(button)
  const from = center(settings)
  settings.style.translate = `${x - from.x}px ${y - 40 - from.y}px`
  await readHint(() => button, 'bottom')
})
async function editingCell(rowHeight: number, dataCount = 10) {
  await render(
    <composed.CellEditingPlayground
      dataCount={dataCount}
      rowHeight={rowHeight}
    />,
  )
  const cells = () =>
    document.querySelectorAll<HTMLElement>(
      '.data-grid__body-row [data-column-id="age"]',
    )
  await expect.poll(() => cells().length).toBeGreaterThan(3)
  const button = (i: number) =>
    cells()[i]!.querySelector<HTMLElement>('.cell__button button')!
  cells()[2]!.scrollIntoView({ inline: 'center', block: 'nearest' })
  await revealCellButtons(cells()[2]!)
  return button
}

test('CHT1: подпись правки удерживает кнопку в высокой строке', async () => {
  const button = await editingCell(64)
  await readHint(() => button(2), 'top')
  expect(button(2).querySelector('svg')).toBeTruthy()
  expect(button(2).parentElement!.offsetWidth).toBeGreaterThan(0)
})

test('CHT2: в плотной таблице подсказка пропускает указатель к правке выше', async () => {
  const button = await editingCell(40)
  await openTooltip(button(2))
  expect(getComputedStyle(hint()!).pointerEvents).toBe('none')
  const at = center(hint()!)
  await pointer.realMouseMove(center(button(2)), at, 5)
  await expect.poll(() => button(1).matches(':hover')).toBe(true)
  await humanClick(button(1))
  await expect.poll(() => document.activeElement?.tagName).toBe('INPUT')
})

const { CellErrorsPlayground } = composeStories(errors)
test('CHT3: переход на причину ошибки и открытие подробностей', async () => {
  await render(<CellErrorsPlayground />)
  const issue = () =>
    document.querySelector<HTMLElement>('button[data-cell-issue]')!
  await expect.poll(issue).toBeTruthy()
  issue().scrollIntoView({ inline: 'center', block: 'nearest' })
  await readHint(issue, 'top')
  await humanClick(issue())
  await expect.poll(() => issue().getAttribute('aria-expanded')).toBe('true')
  await expect.poll(hint).toBeNull()
})
test('CHT5: у последней строки свободное место под кнопкой правки', async () => {
  const button = await editingCell(40, 4)
  await revealCellButtons(
    button(3).closest<HTMLElement>('.data-grid__body-cell')!,
  )
  await readHint(() => button(3), 'bottom')
})
