import { composeStories } from '@storybook/react-vite'
import { expect, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import * as showcase from '../../Customization.DesignSystems.stories'

const { DesignSystemsPlayground } = composeStories(showcase)

test.each([
  { name: 'HeroUI', radius: '12px' },
  { name: 'Material UI', radius: '4px' },
] as const)(
  '$name keeps the search and pagination controls and themes the Columns popup',
  async ({ name, radius }) => {
    await page.viewport(1280, 800)
    await render(<DesignSystemsPlayground system={name} />)
    await expect.element(page.getByTestId('quick-search')).toBeVisible()
    await expect.element(page.getByTestId('pagination-input')).toBeVisible()
    await page.getByTestId('view-settings-button').click()
    const popup = page.getByTestId('view-settings-popover')
    await popup
      .getByRole('button', { name: /columns/i })
      .first()
      .click()
    const search = page
      .getByTestId('column-visibility-menu')
      .getByPlaceholder(/./)
    await expect.element(search).toBeVisible()
    await expect.element(popup).toHaveStyle({ borderRadius: radius })
    await expect
      .element(
        page.elementLocator(document.querySelector('[data-popup-level-back]')!),
      )
      .toHaveStyle({ borderRadius: radius })
    await expect.element(search).toHaveStyle({ borderRadius: radius })
  },
)

test.each(['light', 'dark'])(
  'adjacent tables keep their own theme and portal host in %s mode',
  async theme => {
    const { DesignSystemsPlayground: Sample } = composeStories(showcase, {
      initialGlobals: { theme },
    })
    await page.viewport(1280, 900)
    const original = document.body.getAttribute('data-theme')
    const { container } = await render(
      <>
        <Sample system="HeroUI" />
        <Sample system="Material UI" />
        <Sample system="Quarelle" />
      </>,
    )
    await expect
      .poll(
        () =>
          container.querySelectorAll('[data-testid="view-settings-button"]')
            .length,
      )
      .toBe(3)
    const grids = container.querySelectorAll<HTMLElement>('[data-qrl-grid]')
    const hosts = container.querySelectorAll<HTMLElement>('[data-portal-host]')
    expect(hosts).toHaveLength(3)
    expect(grids).toHaveLength(3)
    expect(grids[0]!.classList.contains('dark')).toBe(theme === 'dark')
    expect(grids[1]!.querySelector('.MuiIconButton-root')).not.toBeNull()
    expect(grids[2]!.querySelector('.MuiIconButton-root')).toBeNull()
    expect(document.body.getAttribute('data-theme')).toBe(original)
    const token = (el: Element, key: string) =>
      getComputedStyle(el)
        .getPropertyValue('--qrl-sys-' + key)
        .trim()
    expect(new Set([...grids].map(grid => token(grid, 'accent'))).size).toBe(3)
    for (const [i, grid] of grids.entries()) {
      await page
        .elementLocator(grid)
        .getByTestId('view-settings-button')
        .click()
      const popup = page
        .elementLocator(hosts[i]!)
        .getByTestId('view-settings-popover')
      await expect.element(popup).toBeVisible()
      for (const key of ['accent', 'radius-outer', 'surface'])
        expect(token(popup.element(), key)).toBe(token(grid, key))
      await userEvent.keyboard('{Escape}')
      await expect
        .poll(() =>
          hosts[i]!.querySelector('[data-testid=view-settings-popover]'),
        )
        .toBeNull()
    }
  },
)

test('changing systems replaces the empty state without changing the document theme', async () => {
  const original = document.body.getAttribute('data-theme')
  const view = await render(
    <DesignSystemsPlayground system="HeroUI" showStub />,
  )
  await expect
    .poll(
      () =>
        view.container.querySelector('[data-slot=empty-state]')?.textContent,
    )
    .toBe('No data')
  await view.rerender(<DesignSystemsPlayground system="Material UI" showStub />)
  await expect
    .poll(
      () => view.container.querySelector('.MuiTypography-root')?.textContent,
    )
    .toBe('No data')
  expect(view.container.querySelector('[data-slot=empty-state]')).toBeNull()
  expect(document.body.getAttribute('data-theme')).toBe(original)
})
