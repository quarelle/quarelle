import { useMemo } from 'react'
import { DataGrid, useCreateTable, type LabelDictionary } from '@quarelle/core'
import { columnSizing, columnSorting, rowSelection } from '@quarelle/plugins'
import { orders, orderColumns } from './first-orders'

export function OrdersTable({
  locale = 'en',
  localization,
}: {
  locale?: 'en' | 'ru'
  localization?: LabelDictionary
}) {
  const columns = useMemo(() => orderColumns(locale), [locale])
  const table = useCreateTable({
    columns,
    data: orders,
    enableToolbar: false,
    enableFooter: false,
    plugins: [columnSorting(), columnSizing(), rowSelection()],
    lang: locale,
    locale: locale === 'ru' ? 'ru-RU' : 'en-US',
  })
  return <DataGrid table={table} height={306} localization={localization} />
}
