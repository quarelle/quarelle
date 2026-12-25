import { composeStories } from '@storybook/react-vite'
import { expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import * as stories from '../../UI.Button.stories'
import * as iconStories from '../../UI.IconButton.stories'

const {
  ButtonVariants,
  ButtonHierarchy,
  ButtonComposition,
  ButtonDanger,
  ButtonLinks,
  ButtonDisabled,
  ButtonKeyboard,
} = composeStories(stories)

const { IconButtonVariants, IconButtonDanger, IconButtonActiveCount } =
  composeStories(iconStories)

test('Button hierarchy: one primary action and independent equal-weight page controls', async () => {
  const { container } = await render(<ButtonHierarchy />)
  const buttons = [...container.querySelectorAll('button')]
  expect(buttons.map(button => button.dataset.variant)).toEqual([
    'outline',
    'ghost',
    'ghost',
    'ghost',
  ])
  const [publish, draft, previous, next] = buttons
  const [result, page] = container.querySelectorAll('output')
  await userEvent.click(draft)
  expect(result.textContent).toMatch(/Черновик сохранён|Draft saved/)
  await userEvent.click(publish)
  expect(result.textContent).toMatch(/Опубликовано|Published/)
  await userEvent.click(previous)
  expect(previous.disabled).toBe(true)
  expect(page.textContent).toContain('1')
  for (let i = 0; i < 4; i++) await userEvent.click(next)
  expect(next.disabled).toBe(true)
  expect(previous.disabled).toBe(false)
  expect(result.textContent).toMatch(/Опубликовано|Published/)
})

test('Счётчик IconButton: 99+ виден целиком без прокрутки до и после нажатия', async () => {
  const { container } = await render(
    <div style={{ width: 238 }}>
      <IconButtonActiveCount />
    </div>,
  )
  const grid = container.querySelector<HTMLElement>('[data-variant-grid]')!
  const badge = [
    ...grid.querySelectorAll<HTMLElement>('[data-active-indicator]'),
  ].find(el => el.textContent === '99+')!
  const check = () => {
    expect(grid.scrollWidth).toBe(grid.clientWidth)
    expect(badge.getBoundingClientRect().right).toBeLessThanOrEqual(
      grid.getBoundingClientRect().right,
    )
    expect(container.firstElementChild!.scrollWidth).toBeLessThanOrEqual(238)
  }
  check()
  await userEvent.click(badge.closest('button')!)
  expect(container.querySelector('output')!.textContent).toContain('100')
  check()
})

const variants = ['outline', 'ghost', 'overlay']

for (const [name, Danger] of Object.entries({
  ButtonDanger,
  IconButtonDanger,
})) {
  test(`${name}: все три оформления требуют подтверждения`, async () => {
    const { container } = await render(<Danger />)
    const buttons = [
      ...container.querySelectorAll<HTMLButtonElement>(
        'button[data-tone="danger"]',
      ),
    ]
    expect(buttons.map(button => button.dataset.variant).sort()).toEqual(
      [...variants].sort(),
    )
    for (const [index, button] of buttons.entries()) {
      await userEvent.click(button)
      expect(container.querySelector('[aria-busy=true]')).toBeNull()
      const [keep, confirm] = [...container.querySelectorAll('button')].slice(
        -2,
      )
      expect(document.activeElement).toBe(keep)
      if (index === 0) await userEvent.keyboard('{Escape}')
      else if (index === 1) await userEvent.click(keep!)
      else {
        await userEvent.click(confirm!)
        expect(confirm!.getAttribute('aria-busy')).toBe('true')
        expect(confirm!.querySelector('[data-pending-spinner]')).toBeTruthy()
        await expect
          .poll(() => container.querySelector('[role=status]'), {
            timeout: 3000,
          })
          .toBeTruthy()
      }
      expect(document.activeElement).toBe(button)
      expect(container.querySelectorAll('button')).toHaveLength(3)
    }
  })
}

test('три строки Button Variants завершают ожидание и допускают повторный запуск', async () => {
  const { container } = await render(<ButtonVariants />)
  await ButtonVariants.play!({
    canvasElement: container,
    globals: { catalog: true },
  })
  for (const button of container.querySelectorAll<HTMLButtonElement>(
    'button[data-async-example]',
  )) {
    await userEvent.click(button)
    expect(button.getAttribute('aria-busy')).toBe('true')
  }
})

test('IconButton Variants запускает независимое ожидание в каждой из 18 строк', async () => {
  const { container } = await render(<IconButtonVariants />)
  await IconButtonVariants.play!({
    canvasElement: container,
    globals: { catalog: true },
  })
  const actions = container.querySelectorAll<HTMLButtonElement>(
    'button[data-async-example]',
  )
  expect(actions).toHaveLength(18)
  await userEvent.click(actions[0]!)
  expect(actions[0]!.getAttribute('aria-busy')).toBe('true')
  expect(
    container.querySelectorAll('[data-async-example][aria-busy="true"]'),
  ).toHaveLength(1)
})

test('Links сохраняет адрес и вкладку в каждом оформлении', async () => {
  const { container } = await render(<ButtonLinks />)
  const links = [...container.querySelectorAll('a')]
  expect(links).toHaveLength(6)
  for (const [index, link] of links.entries()) {
    expect(link.dataset.variant).toBe(variants[Math.floor(index / 2)])
    expect(link.target).toBe(index % 2 ? '_blank' : '_top')
    expect(link.href).toBe(links[index % 2]!.href)
  }
})

test('Composition показывает обе стороны отдельно и вместе для трёх оформлений', async () => {
  const { container } = await render(<ButtonComposition />)
  const buttons = [...container.querySelectorAll('button')]
  expect(buttons).toHaveLength(9)
  for (const [index, button] of buttons.entries()) {
    expect(button.dataset.variant).toBe(variants[index % 3])
    expect(!!button.querySelector('svg')).toBe(index < 3 || index >= 6)
    expect(button.textContent?.includes('(3)')).toBe(index >= 3)
  }
})

test('причина недоступности связана с кнопкой ещё до открытия подсказки', async () => {
  const { container } = await render(<ButtonDisabled />)
  const button = container.querySelector('button')!
  const reason = document.getElementById(
    button.getAttribute('aria-describedby')!,
  )
  expect(reason?.textContent).toMatch(
    /Выберите хотя бы одну строку|Select at least one row/,
  )
  await userEvent.click(
    container.querySelector<HTMLElement>(
      '[role="checkbox"],input[type="checkbox"]',
    )!,
  )
  expect(button.hasAttribute('aria-describedby')).toBe(false)
})

test('Enter и пробел дают по одному результату в Keyboard', async () => {
  const { container } = await render(<ButtonKeyboard />)
  container.querySelector('button')!.focus()
  await userEvent.keyboard('{Enter} ')
  expect(container.querySelector('output')?.textContent).toMatch(/2$/)
})
test('IXS1: sizes keep the icon centered for both shapes and all variants', async () => {
  const { container } = await render(<IconButtonVariants />)
  for (const [size, side, icon] of [
    ['default', 32, 16],
    ['compact', 24, 14],
    ['xs', 20, 12],
  ] as const) {
    const buttons = container.querySelectorAll<HTMLButtonElement>(
      'button[data-async-example]' +
        (size === 'default'
          ? ':not([data-size])'
          : '[data-size="' + size + '"]'),
    )
    expect(buttons).toHaveLength(6)
    for (const button of buttons) {
      const box = button.getBoundingClientRect()
      const svg = button.querySelector('svg')!.getBoundingClientRect()
      expect(box.width).toBe(side)
      expect(box.height).toBe(side)
      expect(svg.width).toBe(icon)
      expect(svg.height).toBe(icon)
      expect(svg.x - box.x).toBe((side - icon) / 2)
      expect(svg.y - box.y).toBe((side - icon) / 2)
      if (size === 'xs') {
        expect(getComputedStyle(button).borderRadius).toBe(
          button.dataset.shape === 'circle' ? '50%' : '4px',
        )
        expect(getComputedStyle(button).margin).toBe('2px')
      }
    }
  }
})
