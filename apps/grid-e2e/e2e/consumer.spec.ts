import { expect, type Page } from '@playwright/test'
import { navigate, test } from './fixture'
import { editOwner, gate, names, orders, owner, settled, sort } from './grid'

test('E01 installed SSR grid hydrates in place and sorts before loading other views', async ({
  page,
}) => {
  const screens: string[] = []
  page.on('request', request => {
    const path = new URL(request.url()).pathname
    if (/\/(probe|draggable|orders|export|flows)-/.test(path))
      screens.push(path)
  })
  await navigate(page, '/')
  await expect(names(page).first()).toHaveText('Order')
  expect(screens).toEqual([])
  await sort(page)
  await expect(names(page).first()).toHaveText('Zebra')
  expect(screens).toEqual([])
  await expect(page.locator('#root')).toHaveAttribute('data-hydrated', 'true')
  await expect(page.locator('#root')).toHaveAttribute(
    'data-header-preserved',
    'true',
  )
})
async function openContext(page: Page) {
  await navigate(page, '/')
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
  const results = page
    .locator('[data-qrl-grid]')
    .nth(1)
    .locator('.data-grid__body-row [data-column-id=name]')
  await search.fill('Test')
  await expect(count).toBeVisible()
  await expect(count).toHaveText(/\b1\D+2\b/)
  await expect(results).toHaveText(['Test'])
  await search.fill('Absent')
  await expect(count).toHaveText(/\b0\D+2\b/)
  await expect(results).toHaveCount(0)
  await search.clear()
  await expect(count).toHaveCount(0)
  await expect(results).toHaveText(['Test', 'Other'])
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
  await expect(
    page.locator('#probe-portal').getByTestId('keyboard-shortcuts'),
  ).toHaveCount(1)
  await expect(shortcuts.locator('input')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(shortcuts).toHaveCount(0)
  await expect(cell).toBeFocused()
  await expect(names(page).first()).toHaveText('Order')
})
test('E04 pinned rows move in order', async ({ page }) => {
  await navigate(page, '/')
  await page.locator('#drag').click()
  const handles = page.getByRole('button', { name: 'Move row', exact: true })
  await handles.nth(1).waitFor({ state: 'attached' })
  const pinned = page.locator('[data-body-edge="top"] [data-column-id=name]')
  const center = page.locator('.data-grid__body [data-column-id=name]')
  await expect(pinned).toHaveText(['Order', 'Zebra'])
  await expect(center).toHaveText(['Third'])
  await handles.first().press('Enter')
  await page.locator('[data-item-id="moveDown"]').click()
  await expect(pinned).toHaveText(['Zebra', 'Order'])
  await expect(center).toHaveText(['Third'])
})
test('E05 virtual list reaches the final item', async ({ page }) => {
  await openContext(page)
  const list = page.getByRole('listbox', { name: 'Virtual list' })
  await expect(
    list.getByRole('option', { name: 'Item 1', exact: true }),
  ).toBeVisible()
  await list.press('End')
  await expect(
    list.getByRole('option', { name: 'Item 999', exact: true }),
  ).toBeVisible()
  // The integration suite measures window growth. Here the old window must go.
  await expect(
    list.getByRole('option', { name: 'Item 1', exact: true }),
  ).toHaveCount(0)
  await list.press('Enter')
  await expect
    .poll(() => list.evaluate(el => el.closest('section')?.dataset.selected))
    .toBe('999')
})

test('E06 rejected save can be retried and persists after reload', async ({
  page,
  expectFailure,
}) => {
  expectFailure('PUT', '/api/owner', 409)
  const writes = await orders(page, true)
  const change = { rowId: '1', ownerId: 'ab' }
  const input = await editOwner(page, change.rowId)
  await input.fill('ab')
  await page.getByTestId('edit-options').getByText('Abel').click()
  await expect.poll(() => writes).toEqual([change])
  const journal = page.getByTestId('failure-log-button')
  const log = page.getByTestId('failure-log')
  await journal.click()
  await expect(log).toContainText('Save refused')
  await page.keyboard.press('Escape')
  await expect(log).toBeHidden()
  await sort(page)
  await expect(names(page)).toHaveText(['Gamma', 'Beta extra'])
  await journal.click()
  await expect(log).toContainText('Save refused')
  await log.locator('button[data-action=retry]').click()
  await expect.poll(() => writes).toEqual([change, change])
  async function checkOwners() {
    await expect(owner(page, '1')).toHaveText('Abel')
    await expect(owner(page, '0')).toHaveText('Old')
  }
  await checkOwners()
  // Повтор закрывает журнал.
  await expect(log).toBeHidden()
  await journal.click()
  await expect(log).toBeVisible()
  await expect(log).not.toContainText('Save refused')
  await expect(log.locator('[data-action=retry]')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await navigate(page)
  await checkOwners()
  expect(writes).toEqual([change, change])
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
  const { blocked, release } = gate()
  await page.route('**/api/owners?q=a', async route => {
    await blocked
    await route.fulfill({ json: [{ id: 'a', name: 'Alice' }] })
  })
  try {
    const input = await editOwner(page, '0')
    await page.getByTestId('edit-options').getByText('Initial').waitFor()
    const stale = page.waitForRequest('**/api/owners?q=a')
    await input.fill('a')
    await stale
    const latest = page.waitForResponse('**/api/owners?q=ab')
    await input.fill('ab')
    await latest
    const list = page.getByTestId('edit-options')
    await expect(list.getByText('Abel')).toBeVisible()
    release()
    await settled(page, 'owner:a')
    await expect(list.getByText('Alice')).toHaveCount(0)
    await expect(list.locator('[data-highlighted]')).toHaveText('Abel')
    const saved = page.waitForResponse('**/api/owner')
    await input.press('Enter')
    expect((await saved).status()).toBe(200)
    await expect(owner(page, '0')).toHaveText('Abel')
    await expect.poll(() => writes).toEqual([{ rowId: '0', ownerId: 'ab' }])
  } finally {
    release()
  }
})
