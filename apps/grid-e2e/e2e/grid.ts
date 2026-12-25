import { expect, type Page } from '@playwright/test'
import { navigate } from './fixture'

export const cell = (page: Page, row: string, column: string) =>
  page.locator(
    `.data-grid__body-row[data-row-id="${row}"] [data-column-id="${column}"]`,
  )

export const names = (page: Page) =>
  page.locator('#root .data-grid__body-row [data-column-id=name]')

export const sort = async (page: Page) => {
  const header = page.locator(
    '#root .data-grid__head-cell[data-column-id=name]',
  )
  await header.hover()
  await header.locator('.column-sort__button').click()
}

export const owner = (page: Page, row: string) => cell(page, row, 'owner')

export function gate() {
  let release!: () => void
  const blocked = new Promise<void>(resolve => {
    release = resolve
  })
  return { blocked, release }
}

// Wait for the consumer's async loader, then allow the grid to paint its result.
export async function settled(page: Page, key: string) {
  await expect(page.locator('html')).toHaveAttribute('data-settled', key)
  await nextPaint(page)
}

export async function nextPaint(page: Page) {
  await page.evaluate(
    () =>
      new Promise<void>(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  )
}

export async function orders(page: Page, failOnce = false) {
  const rows = ['Beta extra', 'Gamma', 'Alpha', 'Beta'].map((name, i) => ({
    name,
    id: String(i),
    owner: { id: 'old', name: 'Old' },
  }))
  const writes: { rowId: string; ownerId: string }[] = []
  await page.route('**/api/orders', route => route.fulfill({ json: rows }))
  await page.route('**/api/owners?*', route =>
    route.fulfill({
      json: route.request().url().endsWith('?q=ab')
        ? [{ id: 'ab', name: 'Abel' }]
        : [{ id: 'initial', name: 'Initial' }],
    }),
  )
  await page.route('**/api/owner', async route => {
    if (route.request().method() !== 'PUT')
      return route.fulfill({ status: 405 })
    const write = route.request().postDataJSON()
    writes.push(write)
    if (failOnce && writes.length === 1) return route.fulfill({ status: 409 })
    const row = rows.find(item => item.id === write.rowId)
    if (!row || write.ownerId !== 'ab') return route.fulfill({ status: 400 })
    row.owner = { id: write.ownerId, name: 'Abel' }
    await route.fulfill({ json: rows })
  })
  await navigate(page, '/?orders')
  await expect(owner(page, '0')).toHaveText('Old')
  return writes
}

export async function editOwner(page: Page, rowId: string) {
  await owner(page, rowId).hover()
  await owner(page, rowId).locator('.cell__button button').first().click()
  const input = page.getByTestId('edit-select')
  await expect(input).toBeFocused()
  return input
}
