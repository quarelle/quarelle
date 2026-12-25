import type { Meta, StoryObj } from '@storybook/react'
import { OrdersTable } from '../../../examples/orders/first-table'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import { defaultControls } from './__mocks__/utils/dataGridControls'
import { RU_LABELS } from '../../../examples/localization/localization.ru'

export default {
  title: 'Quarelle/DataGrid/Orders',
  id: 'tessera-datagrid-orders',
  component: OrdersTable,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof OrdersTable>

export const OrdersPlayground: StoryObj<typeof OrdersTable> = {
  name: 'Playground',
  parameters: defaultControls('locale'),
  argTypes: { locale: { control: 'radio', options: ['en', 'ru'] } },
  render: function Render(args) {
    const storyLocale = useStoryLocale()
    const locale = args.locale ?? storyLocale
    return (
      <OrdersTable
        locale={locale}
        localization={locale === 'ru' ? RU_LABELS : undefined}
      />
    )
  },
}
