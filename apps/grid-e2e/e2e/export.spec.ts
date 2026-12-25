import { readFile } from 'node:fs/promises'
import { expect, type Page, type TestInfo } from '@playwright/test'
import ExcelJS from 'exceljs'
import { names, sort } from './grid'
import { navigate, test } from './fixture'

const original = ['Batch A', 'Other', 'Batch C, "Москва"']

async function openExport(page: Page) {
  await navigate(page, '/?export')
  await expect(names(page)).toHaveText(original)
}

async function downloadFile(
  page: Page,
  info: TestInfo,
  format: 'csv' | 'xlsx',
  rows: 'view' | 'all',
) {
  const button = page.getByTestId('export-button')
  await button.hover()
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await button.click()
  for (const [axis, value] of [
    ['format', format],
    ['rows', rows],
  ] as const) {
    const choice = page
      .getByTestId('export-axis-' + axis)
      .locator(`[role=radio][data-value="${value}"]`)
    await choice.click()
    await expect(choice).toHaveAttribute('aria-checked', 'true')
  }
  const pending = page.waitForEvent('download')
  await page.getByTestId('export-run').click()
  const download = await pending
  const filename = 'orders.' + format
  expect(download.suggestedFilename()).toBe(filename)
  const path = info.outputPath(filename)
  await download.saveAs(path)
  await expect(page.getByTestId('export-panel')).toBeHidden()
  return { path, url: download.url() }
}

// A worker may start and fail, leaving the main thread to produce a valid
// workbook. Track the exact Blob received by the page through to its URL.
async function trackWorkerFile(page: Page) {
  await page.addInitScript(() => {
    const results = new WeakSet<Blob>()
    window.Worker = class extends Worker {
      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options)
        this.addEventListener('message', event => {
          if (event.data instanceof Blob) results.add(event.data)
        })
      }
    }
    const create = URL.createObjectURL.bind(URL)
    URL.createObjectURL = object => {
      const url = create(object)
      if (object instanceof Blob && results.has(object))
        document.documentElement.dataset.workerDownload = url
      return url
    }
  })
}

async function readSheet(path: string) {
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(path)
  expect(workbook.worksheets).toHaveLength(1)
  return workbook.worksheets[0]!
}

const valuesOf = (sheet: ExcelJS.Worksheet) =>
  Array.from({ length: sheet.rowCount }, (_, row) =>
    ['A', 'B', 'C', 'D'].map(column => sheet.getCell(column + (row + 1)).value),
  )

test('E09 CSV downloads the filtered and sorted view exactly once', async ({
  page,
}, info) => {
  const downloads: string[] = []
  page.on('download', file => downloads.push(file.suggestedFilename()))
  await openExport(page)
  const search = page.getByTestId('quick-search')
  await search.fill('Batch')
  await expect(names(page)).toHaveText(['Batch A', 'Batch C, "Москва"'])
  await sort(page)
  const sorted = ['Batch C, "Москва"', 'Batch A']
  await expect(names(page)).toHaveText(sorted)
  const { path } = await downloadFile(page, info, 'csv', 'view')
  const expected = [
    'Order,Units,Rate,Day',
    '"Batch C, ""Москва""",23,0.25,2026-03-03',
    'Batch A,12,0.15,2026-03-01',
  ].join('\r\n')
  expect(await readFile(path)).toEqual(Buffer.from('\uFEFF' + expected, 'utf8'))
  await expect(search).toHaveValue('Batch')
  await expect(names(page)).toHaveText(sorted)
  await search.clear()
  await expect(names(page)).toHaveText(['Other', ...sorted])
  expect(downloads).toEqual(['orders.csv'])
})

test('E10 XLSX downloads the real worker result with typed cells', async ({
  page,
}, info) => {
  const downloads: string[] = []
  page.on('download', file => downloads.push(file.suggestedFilename()))
  await trackWorkerFile(page)
  await openExport(page)
  const search = page.getByTestId('quick-search')
  await search.fill('Other')
  await expect(names(page)).toHaveText(['Other'])
  const { path, url } = await downloadFile(page, info, 'xlsx', 'all')
  await expect(page.locator('html')).toHaveAttribute(
    'data-worker-download',
    url,
  )
  const sheet = await readSheet(path)
  expect(sheet.name).toBe('Orders')
  expect(sheet.rowCount).toBe(4)
  expect(sheet.columnCount).toBe(4)
  expect(valuesOf(sheet)).toEqual([
    ['Order', 'Units', 'Rate', 'Day'],
    ['Batch A', 12, 0.15, new Date('2026-03-01T00:00:00Z')],
    ['Other', 7, 0, new Date('2026-03-02T00:00:00Z')],
    ['Batch C, "Москва"', 23, 0.25, new Date('2026-03-03T00:00:00Z')],
  ])
  expect(sheet.getCell('C2').numFmt).toBe('#,##0.##%')
  await expect(search).toHaveValue('Other')
  await expect(names(page)).toHaveText(['Other'])
  await search.clear()
  await expect(names(page)).toHaveText(original)
  expect(downloads).toEqual(['orders.xlsx'])
})

test('E23 XLSX of a filtered and sorted view downloads those rows in that order with typed cells', async ({
  page,
}, info) => {
  const downloads: string[] = []
  page.on('download', file => downloads.push(file.suggestedFilename()))
  await trackWorkerFile(page)
  await openExport(page)
  const search = page.getByTestId('quick-search')
  await search.fill('Batch')
  await expect(names(page)).toHaveText(['Batch A', 'Batch C, "Москва"'])
  await sort(page)
  const sorted = ['Batch C, "Москва"', 'Batch A']
  await expect(names(page)).toHaveText(sorted)
  const { path, url } = await downloadFile(page, info, 'xlsx', 'view')
  await expect(page.locator('html')).toHaveAttribute(
    'data-worker-download',
    url,
  )
  const sheet = await readSheet(path)
  expect(valuesOf(sheet)).toEqual([
    ['Order', 'Units', 'Rate', 'Day'],
    ['Batch C, "Москва"', 23, 0.25, new Date('2026-03-03T00:00:00Z')],
    ['Batch A', 12, 0.15, new Date('2026-03-01T00:00:00Z')],
  ])
  expect(sheet.getCell('C2').numFmt).toBe('#,##0.##%')
  await expect(search).toHaveValue('Batch')
  await expect(names(page)).toHaveText(sorted)
  expect(downloads).toEqual(['orders.xlsx'])
})

test('E24 XLSX of a view without matches downloads only the header row', async ({
  page,
}, info) => {
  const downloads: string[] = []
  page.on('download', file => downloads.push(file.suggestedFilename()))
  await openExport(page)
  await page.getByTestId('quick-search').fill('Missing')
  await expect(names(page)).toHaveCount(0)
  const { path } = await downloadFile(page, info, 'xlsx', 'view')
  expect(valuesOf(await readSheet(path))).toEqual([
    ['Order', 'Units', 'Rate', 'Day'],
  ])
  expect(downloads).toEqual(['orders.xlsx'])
})
