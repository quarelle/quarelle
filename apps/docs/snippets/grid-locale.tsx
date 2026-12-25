import { DataGrid, useCreateTable, type LabelDictionary } from '@quarelle/core'

const columns = [{ accessorKey: 'name', header: 'Название' }]
const data = [{ id: '1', name: 'Поставка' }]

export function DeliveryGrid({ ruLabels }: { ruLabels: LabelDictionary }) {
  const table = useCreateTable({
    columns,
    data,
    lang: 'ru',
    locale: 'en-US',
    dateLocale: 'en-GB',
    timeZone: 'America/New_York',
  })

  return <DataGrid table={table} localization={ruLabels} />
}
