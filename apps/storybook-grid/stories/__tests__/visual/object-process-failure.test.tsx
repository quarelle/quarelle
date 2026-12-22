import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { afterEach, describe, expect, test } from 'vitest'

import { type Failure, useCreateTable, DataGrid } from '@quarelle/core'
import { columnVisibility, dataExport } from '@quarelle/plugins'
import { humanClick, pendingIndicatorOf } from '../helpers'
import { tableLabels } from '../labels'
import {
  MODULE,
  settingsButton,
  exportButton,
  failModule,
  holdModule,
  heldRequests,
  recordAnnouncements,
  releaseModule,
  sleep,
} from './lazy-helpers'
import { dataExportLabels } from '../../../../../libs/plugins/features/data-export/src/labels'

// Отказ процесса вне таблицы (ADR 0177, OB2): выгрузка и ленивый модуль поповера — дуга
// на своей кнопке, отказ — без отметки, объявлением и записью реестра. Отдельный
// файл: модуль поповера грузится один раз на документ.

afterEach(() => releaseModule(MODULE.settings))

const DATA = Array.from({ length: 20 }, (_, i) => ({
  id: String(i),
  name: `Row ${i}`,
}))

let failures: () => Failure[] = () => []
let refuseExport: (reason: Error) => void = () => {}

const Grid = () => {
  const table = useCreateTable({
    columns: [{ id: 'name', accessorKey: 'name', header: 'Name' }] as never,
    data: DATA,
    getRowId: (row: (typeof DATA)[number]) => row.id,
    // Выгрузку делает «сервер»: промис колбэка — в руках теста.
    dataMode: 'server',
    plugins: [
      columnVisibility(),
      dataExport({
        allow: { rows: ['all'], columns: ['all'], formats: ['csv'] },
        onExport: () =>
          new Promise<void>((_, reject) => {
            refuseExport = reject
          }),
      }),
    ] as never,
  })
  failures = () => (table as { getFailures: () => Failure[] }).getFailures()
  return (
    <div style={{ height: 400 }}>
      <DataGrid table={table as never} />
    </div>
  )
}

/** Отметки отказа на кнопке нет: ни узла отметки, ни описания с причиной. */
const unmarked = (el: HTMLElement) =>
  !el.querySelector('[data-failure-indicator]') &&
  !el.hasAttribute('aria-describedby') &&
  el.getAttribute('aria-busy') !== 'true'

describe('Отказ процесса вне таблицы (ADR 0177)', () => {
  test('OB2: процесс вне таблицы — выгрузка, ленивый модуль поповера — показывает дугу на своей кнопке; дуга гаснет без отметки на кнопке, причина объявляется и записывается в реестр', async () => {
    await holdModule(MODULE.settings)
    await render(<Grid />)
    await expect
      .poll(() => document.querySelector('[role="toolbar"]'))
      .not.toBeNull()
    const announcements = recordAnnouncements()

    // Выгрузка.
    await humanClick(exportButton())
    await expect.poll(() => pendingIndicatorOf(exportButton())).not.toBeNull()
    await userEvent.hover(exportButton())
    expect(exportButton().getAttribute('aria-busy')).toBe('true')
    refuseExport(new Error('Disk full'))
    await expect.poll(() => pendingIndicatorOf(exportButton())).toBeNull()
    expect(unmarked(exportButton())).toBe(true)
    await expect
      .poll(() => announcements.messages)
      .toContain(
        tableLabels.announceActionFailed(
          dataExportLabels(tableLabels).export,
          'Disk full',
        ),
      )
    expect(failures()).toEqual([
      expect.objectContaining({
        action: { plugin: 'dataExport', action: 'export' },
        target: { process: 'export' },
        reason: 'Disk full',
        retry: expect.any(Function),
      }),
    ])

    // Ленивый модуль поповера: загрузка задержана, затем оборвана.
    await humanClick(settingsButton())
    await expect.poll(() => heldRequests(MODULE.settings)).toBeGreaterThan(0)
    await expect.poll(() => pendingIndicatorOf(settingsButton())).not.toBeNull()
    await userEvent.hover(settingsButton())
    expect(settingsButton().getAttribute('aria-busy')).toBe('true')
    await failModule(MODULE.settings)
    await expect.poll(() => pendingIndicatorOf(settingsButton())).toBeNull()
    await sleep(100)
    expect(unmarked(settingsButton())).toBe(true)
    expect(
      document.querySelector('[role="dialog"] [role="checkbox"]'),
    ).toBeNull()
    await expect
      .poll(() => announcements.messages)
      .toContain(tableLabels.loadFailed(tableLabels.viewSettings))
    expect(failures().map(failure => failure.target)).toEqual([
      { process: 'export' },
      { process: `lazy:${tableLabels.viewSettings}` },
    ])
    announcements.stop()
  })
})
