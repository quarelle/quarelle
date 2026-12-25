import { composeStories } from '@storybook/react-vite'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { test, expect, vi } from 'vitest'
import { UiComponentsProvider } from '../../../../../libs/grid/rendering/src/controls/components'
import { PopupLevelBack } from '../../../../../libs/ui/popup/src/levels/PopupLevels'
import { PopupNavItem } from '../../../../../libs/ui/popup/src/levels/PopupNavItem'
import { type UiRoleProps } from '@quarelle/core'
import { NavigationItem } from '@quarelle/ui'
import * as stories from '../../UI.NavigationItem.stories'
const { NavigationItemPlayground, NavigationItemVariants } =
  composeStories(stories)
test.each([true, false])(
  'UIREV6: clipped navigation value with button=%s has one Tab stop',
  async actionable => {
    const value = 'Long'.repeat(30)
    const { container } = await render(
      <div style={{ width: 190 }}>
        <button>Before</button>
        <NavigationItem
          title="Format"
          value={value}
          onAction={actionable ? vi.fn() : undefined}
        />
        <button>After</button>
      </div>,
    )
    const buttons = container.querySelectorAll('button')
    buttons[0]!.focus()
    await userEvent.keyboard('{Tab}')
    expect(document.activeElement).toBe(
      actionable
        ? buttons[1]
        : container.querySelector('[data-popup-nav-value]')!.parentElement,
    )
    await expect
      .poll(() => document.querySelector('[data-tooltip-popup]')?.textContent)
      .toBe(value)
    await userEvent.keyboard('{Escape}{Tab}')
    expect(document.activeElement).toBe(buttons[buttons.length - 1])
  },
)

const arrow = '[data-popup-item-mark="submenu"]'
function expectAlignedArrow(row: Element) {
  const icon = row
    .querySelector('[data-popup-item-icon] svg')!
    .getBoundingClientRect()
  const label = row.querySelector('[data-popup-item-label]')!
  const line = parseFloat(getComputedStyle(label).lineHeight)
  expect(icon.top + icon.height / 2).toBeCloseTo(
    label.getBoundingClientRect().top + line / 2,
    0,
  )
}

test('NVIT5: перенос сохраняет стрелку на первой строке в строке и заголовке панели', async () => {
  const title = 'Назад к настройкам представления'
  await render(
    <div className="qrl-theme" style={{ width: 156 }}>
      <NavigationItem direction="back" title={title} onAction={() => {}} />
      <PopupLevelBack label={title} ariaLabel={title} onClick={() => {}} />
    </div>,
  )
  const rows = document.querySelectorAll('[data-popup-nav-item]')
  expect(rows).toHaveLength(2)
  for (const row of rows) {
    const label = row.querySelector('[data-popup-item-label]')!
    expect(label.getBoundingClientRect().height).toBeGreaterThan(
      parseFloat(getComputedStyle(label).lineHeight) * 1.5,
    )
    expectAlignedArrow(row)
  }
})

test('NVIT1: вход и возврат с клавиатуры', async () => {
  await render(<NavigationItemPlayground />)
  const row = document.querySelector('button[data-popup-nav-item]')!
  const initial = row.textContent
  expect(row.querySelector(arrow)).toBeTruthy()
  await userEvent.click(row)
  expect(row.textContent).not.toBe(initial)
  expect(row.querySelector(arrow)).toBeNull()
  expectAlignedArrow(row)
  expect(row.getBoundingClientRect().height).toBeCloseTo(
    parseFloat(
      getComputedStyle(row).getPropertyValue(
        '--qrl-comp-popup-item-min-height',
      ),
    ),
    0,
  )
  expect(document.activeElement).toBe(row)
  await userEvent.keyboard('{Enter}')
  expect(row.textContent).toBe(initial)
  await userEvent.keyboard(' ')
  expect(row.textContent).not.toBe(initial)
})
test('NVIT2: статичный текст и недоступная кнопка', async () => {
  const activate = vi.fn()
  await render(
    <>
      <NavigationItem title="Static" value="10" />
      <NavigationItem
        title="Locked"
        description="Unavailable"
        disabled
        onAction={activate}
      />
    </>,
  )
  const labels = document.querySelectorAll('[data-popup-item-label]')
  expect(labels[0].closest('button')).toBeNull()
  expect(document.querySelector(arrow)).toBeNull()
  const button = labels[1].closest('button')!
  expect(button.getAttribute('aria-disabled')).toBe('true')
  button.focus()
  expect(document.activeElement).toBe(button)
  await userEvent.keyboard('{Enter} ')
  // Playwright skips aria-disabled controls. Exercise the DOM click path too.
  button.click()
  expect(activate).not.toHaveBeenCalled()
})
test('NVIT3: только обрезанное значение показывает подсказку', async () => {
  await render(<NavigationItemVariants />)
  const values = document.querySelectorAll<HTMLElement>(
    '[data-popup-nav-value] > span',
  )
  const long = values[3]
  expect(values[0].scrollWidth).toBeLessThanOrEqual(values[0].clientWidth)
  expect(long.scrollWidth).toBeGreaterThan(long.clientWidth)
  expect(getComputedStyle(long).textOverflow).toBe('ellipsis')
  await userEvent.hover(values[0]!)
  await new Promise(resolve => setTimeout(resolve, 500))
  expect(document.querySelector('[data-tooltip-popup]')).toBeNull()
  await userEvent.hover(long)
  await expect
    .poll(() => document.querySelector('[data-tooltip-popup]')?.textContent)
    .toBe(long.textContent)
})
function Replacement({
  title,
  onAction,
  value,
  children,
  'aria-describedby': id,
}: UiRoleProps['NavigationItem']) {
  return (
    <>
      <button type="button" aria-describedby={id} onClick={onAction}>
        {title} ({value})
      </button>
      {children}
    </>
  )
}
test('NVIT4: полная подмена сохраняет описание, фокус и исходное событие', async () => {
  let target: HTMLButtonElement | undefined
  await render(
    <UiComponentsProvider components={{ NavigationItem: Replacement }}>
      <PopupNavItem
        title="Section"
        value="2"
        aria-describedby="hint"
        onAction={event => {
          target = event.currentTarget
        }}
      >
        <span hidden id="hint">
          Details
        </span>
      </PopupNavItem>
      <NavigationItem title="Standalone" onAction={() => {}} />
    </UiComponentsProvider>,
  )
  const button = document.querySelector('button')!
  expect(button.textContent).toBe('Section (2)')
  expect(
    document.getElementById(button.getAttribute('aria-describedby')!)
      ?.textContent,
  ).toBe('Details')
  button.focus()
  await userEvent.keyboard('{Enter}')
  expect(target).toBe(button)
  expect(document.activeElement).toBe(button)
  expect(document.querySelector('[data-popup-nav-item]')?.textContent).toBe(
    'Standalone',
  )
})
