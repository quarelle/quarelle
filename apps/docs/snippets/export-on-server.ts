import type { ExportHooks } from '@quarelle/plugins'

export const createFileOnServer: ExportHooks['onExport'] = async (
  { settings, columns, rowIds, query, selection },
  context,
) => {
  const response = await fetch('/api/orders/export', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      rows: settings.rows,
      format: settings.format,
      columns: columns.map(column => column.id),
      rowIds,
      query,
      selection,
    }),
    signal: context?.signal,
  })
  if (!response.ok) throw new Error('The server could not create the file.')

  const url = URL.createObjectURL(await response.blob())
  const link = document.createElement('a')
  link.href = url
  link.download = `orders.${settings.format}`
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
