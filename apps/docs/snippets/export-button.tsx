import { useState } from 'react'
import type { ExportSettings } from '@quarelle/plugins'

interface ExportTable {
  exportData: (settings?: string | Partial<ExportSettings>) => Promise<void>
}

/** The table needs `dataExportModel` or `dataExport`. */
export function ExportSelected({ table }: { table: ExportTable }) {
  const [error, setError] = useState('')

  const run = async () => {
    setError('')
    try {
      await table.exportData({ rows: 'selected', format: 'csv' })
    } catch {
      setError('The file was not created. Try again.')
    }
  }

  return (
    <>
      <button type="button" onClick={() => void run()}>
        Export selected orders
      </button>
      <p role="alert">{error}</p>
    </>
  )
}
