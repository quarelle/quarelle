import { expect, type Page } from '@playwright/test'
import { navigate, test } from './fixture'
import {
  cell,
  editOwner,
  gate,
  names,
  nextPaint,
  orders,
  owner,
  settled,
} from './grid'

async function open(page: Page, flow: string) {
  await navigate(page, '/?flow=' + flow)
  await expect(names(page).first()).toHaveText('Alpha')
}

const change = { rowId: '0', columnId: 'name', value: 'Edited' }
async function checkEdit(page: Page) {
  await expect(page.getByTestId('writes')).toHaveText(
    JSON.stringify([[change]]),
  )
  await expect(cell(page, '0', 'name')).toHaveText(change.value)
}

test('E11 Escape cancels a lookup without saving', async ({ page }) => {
  const writes = await orders(page)
  const input = await editOwner(page, '0')
  await input.fill('ab')
  await expect(page.getByTestId('edit-options').getByText('Abel')).toBeVisible()
  await input.press('Escape')
  // An open list may consume the first Escape.
  if (await input.isVisible()) await input.press('Escape')
  await expect(input).toBeHidden()
  await expect(owner(page, '0')).toHaveText('Old')
  await filterAfterCancel(page)
  expect(writes).toEqual([])
})

async function filterAfterCancel(page: Page) {
  await page.getByTestId('quick-search').fill('Gamma')
  await expect(names(page)).toHaveText(['Gamma'])
  await page.getByTestId('quick-search').clear()
  await expect(owner(page, '0')).toHaveText('Old')
}

test('E12 invalid editor value stays editable until corrected', async ({
  page,
}) => {
  await open(page, 'editor')
  const target = cell(page, '0', 'name')
  await target.press('F2')
  const input = target.locator('input')
  await input.fill('Invalid')
  await input.press('Enter')
  await expect(input).toHaveAttribute('aria-invalid', 'true')
  await expect(input).toHaveAccessibleDescription('Reserved name')
  await expect(page.getByTestId('writes')).toHaveText('[]')
  await input.fill(change.value)
  await input.press('Enter')
  await checkEdit(page)
  await navigate(page)
  await expect(cell(page, '0', 'name')).toHaveText(change.value)
})

async function server(page: Page, delay: string | null, fail = false) {
  const { blocked, release } = gate()
  const calls: string[] = []
  const requests: string[] = []
  await page.route('**/api/rows?*', async route => {
    const params = new URL(route.request().url()).searchParams
    const query = params.get('q')!
    requests.push(params.toString())
    calls.push(query)
    const index = calls.length
    if (fail && index === 1) return route.fulfill({ status: 503 })
    const held = delay === query && (query !== '' || index === 1)
    if (held) await blocked
    const name = held ? 'Obsolete' : query === 'ab' ? 'Abel' : 'Alpha'
    await route.fulfill({
      json: {
        request: 'rows:' + index,
        rows: [{ id: '0', name, units: 1, code: 'A' }],
      },
    })
  })
  await navigate(page, '/?flow=server')
  return { calls, requests, release }
}

test('E13 failed first block retries the original query once', async ({
  page,
  expectFailure,
}) => {
  expectFailure('GET', '/api/rows?q=&start=0&end=50', 503)
  const { requests } = await server(page, null, true)
  await expect(page.getByTestId('load-error-stub')).toContainText(
    'Rows unavailable',
  )
  const retry = page.getByTestId('load-error-retry')
  await expect(retry).toBeVisible()
  await retry.click()
  await expect(names(page)).toHaveText(['Alpha'])
  await expect(retry).toBeHidden()
  expect(requests).toEqual(['q=&start=0&end=50', 'q=&start=0&end=50'])
})

test('E14 late server rows cannot overwrite a newer query', async ({
  page,
}) => {
  const { calls, release } = await server(page, 'a')
  try {
    await expect(names(page)).toHaveText(['Alpha'])
    const search = page.getByTestId('quick-search')
    await search.fill('a')
    await expect.poll(() => calls).toEqual(['', 'a'])
    await search.fill('ab')
    await expect(names(page)).toHaveText(['Abel'])
    release()
    await settled(page, 'rows:2')
    await expect(search).toHaveValue('ab')
    await expect(names(page)).toHaveText(['Abel'])
    expect(calls).toEqual(['', 'a', 'ab'])
  } finally {
    release()
  }
})

test('E15 native clipboard pastes a typed rectangle in one batch', async ({
  page,
}) => {
  await open(page, 'clipboard')
  await cell(page, '0', 'name').click()
  await cell(page, '1', 'units').click({ modifiers: ['Shift'] })
  await page.keyboard.press('ControlOrMeta+c')
  await cell(page, '2', 'name').click()
  await page.keyboard.press('ControlOrMeta+v')
  const batch = ['Alpha', 'Bravo'].flatMap((value, i) => [
    { rowId: String(i + 2), columnId: 'name', value },
    { rowId: String(i + 2), columnId: 'units', value: i + 1 },
  ])
  await expect(page.getByTestId('writes')).toHaveText(JSON.stringify([batch]))
  await navigate(page)
  await expect(names(page)).toHaveText(['Alpha', 'Bravo', 'Alpha', 'Bravo'])
  await expect(cell(page, '2', 'units')).toHaveText('1')
  await expect(cell(page, '3', 'units')).toHaveText('2')
  await expect(cell(page, '3', 'code')).toHaveText('SKU-3')
})

test('E16 batch action includes hidden selections across pages', async ({
  page,
}) => {
  await open(page, 'selection')
  const select = (id: string) =>
    page
      .locator(`.data-grid__body-row[data-row-id="${id}"]`)
      .getByRole('checkbox')
  await select('0').click()
  await page.locator('[data-page-action=next]').click()
  await select('3').click()
  await page.getByTestId('quick-search').fill('Delta')
  await expect(names(page)).toHaveText(['Delta'])
  await expect(select('3')).toBeChecked()
  await page.getByRole('button', { name: 'Process selected' }).click()
  await expect(page.getByTestId('processed')).toHaveText('0,3')
  await page.getByTestId('quick-search').clear()
  await expect(select('0')).toBeChecked()
  await expect(select('1')).not.toBeChecked()
})

test('E17 pointer drag persists the row order after reload', async ({
  page,
}) => {
  await open(page, 'drag')
  const handle = page
    .getByRole('button', { name: 'Move row', exact: true })
    .first()
  await cell(page, '0', 'name').hover()
  await handle.hover()
  const source = await handle.boundingBox()
  if (!source) throw new Error('Missing drag handle')
  const x = source.x + source.width / 2
  await page.mouse.down()
  try {
    await page.mouse.move(x, source.y + source.height / 2 + 6)
    await expect(page.locator('.data-grid-body__row')).toBeVisible()
    const target = await cell(page, '2', 'name').boundingBox()
    if (!target) throw new Error('Missing drop target')
    const y = target.y + target.height / 2
    await page.mouse.move(x, y, { steps: 12 })
    await nextPaint(page)
    await page.mouse.move(x, y + 1)
    await nextPaint(page)
    await expect(
      page.locator('.data-grid__body-row[data-row-draggable=true]'),
    ).toBeVisible()
  } finally {
    await page.mouse.up()
  }
  const expected = ['Bravo', 'Charlie', 'Alpha', 'Delta']
  await expect(names(page)).toHaveText(expected)
  await navigate(page)
  await expect(names(page)).toHaveText(expected)
})

test('E18 controlled column layout survives reload', async ({ page }) => {
  await open(page, 'layout')
  const headers = page.locator('.data-grid__head-cell[data-column-id]')
  const ids = () =>
    headers.evaluateAll(items =>
      items.map(item => item.getAttribute('data-column-id')),
    )
  const width = () =>
    cell(page, '0', 'name').evaluate(el => el.getBoundingClientRect().width)
  await expect.poll(ids).toEqual(['name', 'units', 'code'])
  const initial = await width()
  const compact = async () => {
    await expect.poll(ids).toEqual(['units', 'name'])
    await expect.poll(width).toBeGreaterThan(initial)
    await expect(cell(page, '0', 'code')).toHaveCount(0)
  }
  await page.getByRole('button', { name: 'Apply compact view' }).click()
  await compact()
  await expect
    .poll(() =>
      page.evaluate(
        () => JSON.parse(localStorage.getItem('sizes') ?? '{}').name,
      ),
    )
    .toBe(280)
  const saved = await width()
  await navigate(page)
  await compact()
  await expect.poll(width).toBe(saved)
})

test('E19 shortcut portals inherit only their grid theme and language', async ({
  page,
}) => {
  await navigate(page, '/?flow=locales')
  for (const [lang, label, color] of [
    ['en', 'Find command', 'gold'],
    ['ru', 'Найти действие', 'teal'],
    ['en', 'Find command', 'gold'],
  ] as const) {
    const target = page
      .locator(
        `section[lang="${lang}"] .data-grid__body-row [data-column-id=name]`,
      )
      .first()
    await target.press('ControlOrMeta+Slash')
    const help = page.getByTestId('keyboard-shortcuts')
    await expect(help.getByPlaceholder(label)).toBeFocused()
    const theme = await help.evaluate(el => ({
      color: getComputedStyle(el)
        .getPropertyValue('--qrl-comp-popup-bg')
        .trim(),
      dark: !!el.closest('.dark'),
      shop: el.closest('.shop-en, .shop-ru')?.classList.contains('shop-ru'),
      outside: !el.closest('[data-qrl-grid]'),
    }))
    expect(theme).toEqual({
      color,
      dark: lang === 'ru',
      shop: lang === 'ru',
      outside: true,
    })
    await page.keyboard.press('Escape')
    await expect(target).toBeFocused()
    await expect(help).toHaveCount(0)
  }
})

test('E20 keyboard navigation resumes after an edit', async ({ page }) => {
  await open(page, 'editor')
  const start = cell(page, '0', 'name')
  await start.focus()
  await page.keyboard.press('ArrowDown')
  await expect(cell(page, '1', 'name')).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(start).toBeFocused()
  await page.keyboard.press('F2')
  await expect(start.locator('input')).toBeFocused()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.type(change.value)
  await page.keyboard.press('Enter')
  await checkEdit(page)
  await expect(start).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(cell(page, '0', 'units')).toBeFocused()
})

test('E21 returning to a screen ignores the previous instance response', async ({
  page,
}) => {
  const { calls, release } = await server(page, '')
  try {
    await expect.poll(() => calls.length).toBe(1)
    await page.getByText('Leave orders').click()
    await expect(page.locator('[data-qrl-grid]')).toHaveCount(0)
    await page.getByText('Open orders').click()
    await expect(names(page)).toHaveText(['Alpha'])
    release()
    await settled(page, 'rows:1')
    await expect(names(page)).toHaveText(['Alpha'])
    expect(calls).toEqual(['', ''])
  } finally {
    release()
  }
})

test('E22 standalone form rejects duplicate submission and recovers after 503', async ({
  page,
  expectFailure,
}) => {
  const attempts = [gate(), gate()]
  const invites: unknown[] = []
  const payload = { email: 'user@example.org' }
  expectFailure('POST', '/api/invite', 503)
  await page.route('**/api/invite', async route => {
    const index = invites.length
    invites.push(route.request().postDataJSON())
    await attempts[index]?.blocked
    await route.fulfill({
      status: index === 0 ? 503 : 200,
      json: { ok: index !== 0 },
    })
  })
  try {
    await navigate(page, '/?flow=invite')
    const email = page.getByRole('textbox', { name: /Email/ })
    const submit = page.getByRole('button', { name: 'Invite' })
    const result = page.getByTestId('result')
    await submit.click()
    await expect(email).toBeFocused()
    await expect(email).toHaveAttribute('aria-invalid', 'true')
    expect(invites).toEqual([])
    await email.fill(payload.email)
    for (const [index, attempt] of attempts.entries()) {
      if (index === 0) await email.press('Enter')
      else await submit.click()
      await expect.poll(() => invites.length).toBe(index + 1)
      await expect(result).toHaveText('sending')
      await expect(submit).toHaveAttribute('aria-busy', 'true')
      await expect(submit).toBeDisabled()
      await email.press('Enter')
      await nextPaint(page)
      expect(invites).toHaveLength(index + 1)
      attempt.release()
      await expect(result).toHaveText(index === 0 ? 'error' : 'sent')
      await expect(submit).toBeEnabled()
      await expect(submit).not.toHaveAttribute('aria-busy', 'true')
      await expect(email).toHaveValue(payload.email)
    }
    expect(invites).toEqual([payload, payload])
  } finally {
    for (const attempt of attempts) attempt.release()
  }
})
