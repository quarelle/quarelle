import { useMemo } from 'react'
import { orders, orderColumns } from '../../../../examples/orders/first-orders'
import { DataGrid, useCreateTable } from '@quarelle/core'
import { columnSizing, columnSorting, rowSelection } from '@quarelle/plugins'
import type { RU_LABELS } from '../../../../examples/localization/localization.ru'

export function OrdersTable({
  locale,
  localization,
}: {
  locale: 'en' | 'ru'
  localization?: typeof RU_LABELS
}) {
  const columns = useMemo(() => orderColumns(locale), [locale])
  const table = useCreateTable({
    columns,
    data: orders,
    enableToolbar: false,
    enableFooter: false,
    plugins: [columnSorting(), columnSizing(), rowSelection()],
    locale: locale === 'ru' ? 'ru-RU' : 'en-US',
  })
  return <DataGrid table={table} height={306} localization={localization} />
}
