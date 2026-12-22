import { test as base, expect, type Page } from '@playwright/test'

const test = base.extend<{ monitored: void }>({
  monitored: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on('pageerror', error => errors.push(error.message))
      page.on('response', response => {
        if (
          response.status() >= 400 &&
          new URL(response.url()).pathname !== '/api/owner'
        )
          errors.push(response.status() + ' ' + response.url())
      })
      await use()
      expect(errors).toEqual([])
    },
    { auto: true },
  ],
})
const names = (page: Page) =>
  page.locator('#root .data-grid__body-row [data-column-id=name]')
const sort = async (page: Page) => {
  await page.getByRole('columnheader').first().hover()
  await page.locator('.column-sort__button').first().click()
}
test('E01 installed SSR grid hydrates in place and sorts before loading other views', async ({
  page,
}) => {
  await page.goto('/')
  await expect(names(page).first()).toHaveText('Order')
  expect(
    await page.evaluate(
      () =>
        performance
          .getEntriesByType('resource')
          .filter(entry => /probe-|draggable-|orders-/.test(entry.name)).length,
    ),
  ).toBe(0)
  await sort(page)
  await expect(names(page).first()).toHaveText('Zebra')
  await expect(page.locator('#root')).toHaveAttribute('data-hydrated', 'true')
})
async function openContext(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Check context' }).click()
  await expect(page.getByText('Shared context', { exact: true })).toBeVisible()
}
test('E02 custom toolbar shares the filter and field adapter', async ({
  page,
}) => {
  await openContext(page)
  const search = page.locator(
    '[role="toolbar"] [data-product-field] [data-testid="quick-search"]',
  )
  const count = page.getByTestId('filtered-rows-count')
  await search.fill('Absent')
  await expect(count).toBeVisible()
  await expect(page.getByText('Test', { exact: true })).toHaveCount(0)
  await search.clear()
  await expect(count).toHaveCount(0)
  await expect(page.getByText('Test', { exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Directory' })).toBeVisible()
  await expect(
    page.getByRole('checkbox', { name: 'Include totals' }),
  ).toBeVisible()
})
test('E03 help returns focus to the second grid', async ({ page }) => {
  await openContext(page)
  const cell = page
    .locator('[data-qrl-grid]')
    .nth(1)
    .locator('.data-grid__body-row [data-column-id=name]')
    .first()
  await cell.focus()
  await page.keyboard.press('ControlOrMeta+Slash')
  const shortcuts = page.getByTestId('keyboard-shortcuts')
  await expect(shortcuts).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(shortcuts).toHaveCount(0)
  await expect(cell).toBeFocused()
  await expect(names(page).first()).toHaveText('Order')
})
test('E04 pinned rows move in order', async ({ page }) => {
  await page.goto('/')
  await page.locator('#drag').click()
  const handles = page.getByRole('button', { name: 'Move row', exact: true })
  await handles.nth(1).waitFor({ state: 'attached' })
  await expect(names(page).nth(0)).toHaveText('Order')
  await expect(names(page).nth(1)).toHaveText('Zebra')
  await handles.first().press('Enter')
  await page.locator('[data-item-id="moveDown"]').click()
  await expect(names(page).nth(0)).toHaveText('Zebra')
  await expect(names(page).nth(1)).toHaveText('Order')
})
test('E05 virtual list reaches the final item', async ({ page }) => {
  await openContext(page)
  const list = page.getByRole('listbox', { name: 'Virtual list' })
  await list.press('End')
  await expect(
    list.getByRole('option', { name: 'Item 999', exact: true }),
  ).toBeVisible()
  expect(await list.getByRole('option').count()).toBeLessThan(1000)
  await list.press('Enter')
  await expect
    .poll(() => list.evaluate(el => el.closest('section')?.dataset.selected))
    .toBe('999')
})

const owner = (page: Page) =>
  page.locator('.data-grid__body-row [data-column-id=owner]').first()
async function orders(page: Page, failOnce = false) {
  const rows = ['Gamma', 'Beta', 'Alpha', 'Beta extra'].map((name, i) => ({
    name,
    id: String(i),
    owner: { id: 'old', name: 'Old' },
  }))
  const writes: string[] = []
  await page.route('**/api/orders', route => route.fulfill({ json: rows }))
  await page.route('**/api/owners?*', route =>
    route.fulfill({ json: [{ id: 'ab', name: 'Abel' }] }),
  )
  await page.route('**/api/owner', async route => {
    writes.push(route.request().postDataJSON().id)
    if (failOnce && writes.length === 1) return route.fulfill({ status: 409 })
    rows[0]!.owner = { id: writes.at(-1)!, name: 'Abel' }
    await route.fulfill({ json: rows })
  })
  await page.goto('/?orders')
  await expect(owner(page)).toHaveText('Old')
  return writes
}
async function editOwner(page: Page) {
  await owner(page).hover()
  await owner(page).locator('.cell__button button').first().click()
  const input = page.getByTestId('edit-select')
  await expect(input).toBeFocused()
  return input
}
test('E06 rejected save can be retried and persists after reload', async ({
  page,
}) => {
  const writes = await orders(page, true)
  await editOwner(page)
  await page.getByTestId('edit-options').getByText('Abel').click()
  await expect.poll(() => writes).toEqual(['ab'])
  await page.getByTestId('failure-log-button').click()
  await expect(page.getByTestId('failure-log')).toContainText('Save refused')
  await page
    .getByTestId('failure-log')
    .locator('button[data-action=retry]')
    .click()
  await expect.poll(() => writes).toEqual(['ab', 'ab'])
  await expect(owner(page)).toHaveText('Abel')
  await page.reload()
  await expect(owner(page)).toHaveText('Abel')
  expect(writes).toEqual(['ab', 'ab'])
})
test('E07 filtering resets the page and retains sorting', async ({ page }) => {
  await orders(page)
  await sort(page)
  await page.locator('[data-page-action=next]').click()
  await expect(names(page)).toHaveText(['Beta', 'Alpha'])
  await page.getByTestId('quick-search').fill('Beta')
  await expect(names(page)).toHaveText(['Beta extra', 'Beta'])
  const pagination = page.getByRole('navigation', { name: 'Pagination' })
  await expect(pagination).toContainText('1–2 of 2')
  await expect(page.getByRole('button', { name: 'Next page' })).toBeDisabled()
  await page.getByTestId('quick-search').clear()
  await expect(pagination).toContainText('1–2 of 4')
  await expect(names(page)).toHaveText(['Gamma', 'Beta extra'])
})
test('E08 obsolete owner response never replaces the latest match', async ({
  page,
}) => {
  const writes = await orders(page)
  let release!: () => void
  const blocked = new Promise<void>(resolve => {
    release = resolve
  })
  await page.route('**/api/owners?q=a', async route => {
    await blocked
    await route.fulfill({ json: [{ id: 'a', name: 'Alice' }] })
  })
  const input = await editOwner(page)
  await page.getByTestId('edit-options').getByText('Abel').waitFor()
  const stale = page.waitForRequest('**/api/owners?q=a')
  await input.fill('a')
  await stale
  const latest = page.waitForResponse('**/api/owners?q=ab')
  await input.fill('ab')
  await latest
  const list = page.getByTestId('edit-options')
  await expect(list.getByText('Abel')).toBeVisible()
  const finished = page.waitForEvent('requestfinished', request =>
    request.url().endsWith('?q=a'),
  )
  release()
  await finished
  await expect(list.getByText('Alice')).toHaveCount(0)
  await input.press('Enter')
  await expect.poll(() => writes).toEqual(['ab'])
})
