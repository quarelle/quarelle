import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsTranslation, DocsStates } from './DocsText'
import markdown from '../../../docs/ui-kit/components/ListBox.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const listDocs = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'ListBox lets users choose one or more options from a list that stays visible after selection.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { ListBox } from '@quarelle/ui'\n\nconst options = [\n  { value: 'msk', label: 'Moscow' },\n  { value: 'kzn', label: 'Kazan' },\n  { value: 'oms', label: 'Omsk' },\n]\n\nfunction Warehouse() {\n  const [value, setValue] = useState('msk')\n  return (\n    <ListBox\n      label=\"Warehouse\"\n      options={options}\n      value={value}\n      onValueChange={setValue}\n    />\n  )\n}"
        }
      />
    ),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'Pass a key or null for a single warehouse. Set multiple and pass an array of keys for several warehouses. Tell users how many options they can select above the list. Hover over a clipped label or touch and hold it for half a second to read it without selecting the option.',
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: (
      <Source
        language="tsx"
        code={
          '<>\n  <ListBox label="Warehouse" options={options} value={key} onValueChange={setKey} />\n  <ListBox multiple label="Warehouses" options={options} value={keys} onValueChange={setKeys} />\n</>'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  longLabel: guide.state({
    title: { ru: 'Длинные названия пунктов', en: 'Long option labels' },
    description:
      'Put the distinguishing detail first or show it in `end`. Hover over a clipped label or move to the option with the arrow keys to read it before selecting it. Escape dismisses the tooltip.',
    example:
      "<ListBox\n  label=\"Warehouse\"\n  value={warehouse}\n  onValueChange={setWarehouse}\n  options={[\n    { value: 'N', label: 'London distribution centre — North terminal', record: 'North' },\n    { value: 'S', label: 'London distribution centre — South terminal', record: 'South' },\n  ]}\n  getOptionContent={({ option }) => ({ end: option.record })}\n/>",
  }),

  details: guide.state({
    title: { ru: 'Оформление пункта', en: 'Option content' },
    description:
      'Show the address below the warehouse name and its code on the right.',
    example:
      '<ListBox\n  label="Warehouse"\n  options={warehouses.map(record => ({ value: record.id, label: record.city, record }))}\n  value={value}\n  onValueChange={setValue}\n  getOptionContent={({ option }) => ({ description: option.record.address, end: option.record.code })}\n/>',
  }),
  search: guide.state({
    title: { ru: 'Поиск', en: 'Search' },
    description:
      'Filter options in the application and keep selected keys separate from the results. The query highlights matches. Clear the search to reveal hidden selections.',
    example:
      'const [query, setQuery] = useState(\'\')\nconst needle = query.trim().toLowerCase()\nconst visible = options.filter(item => item.label.toLowerCase().includes(needle))\n\nreturn (\n  <>\n    <Field type="search" aria-label="Find a warehouse" value={query} onChange={event => setQuery(event.target.value)} />\n    <ListBox multiple label="Warehouses" query={needle} options={visible} value={keys} onValueChange={setKeys} />\n  </>\n)',
  }),
  virtualized: guide.state({
    title: { ru: 'Длинный список', en: 'Long lists' },
    description:
      'Enable virtualized for large collections. The list renders the visible rows with a buffer and keeps the active option mounted. Press End to reach the last warehouse.',
    example:
      '<ListBox virtualized multiple label="Warehouses" options={options} value={keys} onValueChange={setKeys} />',
  }),
  limits: guide.state({
    title: { ru: 'Ограничения выбора', en: 'Selection limits' },
    description:
      'At the limit, the arrow keys, Home and End skip warehouses you cannot add. Clear a selection before choosing another warehouse. Leaving the list or submitting the form checks the minimum. Lowering the maximum preserves the selection until corrected.',
    example:
      '<Form onSubmit={apply}>\n  <ListBox multiple minSelected={2} maxSelected={2} lang="en" label="Warehouses" options={options} value={keys} onValueChange={setKeys} />\n  <Button type="submit">Apply</Button>\n</Form>',
  }),
  keyboard: guide.state({
    title: { ru: 'Клавиатура', en: 'Keyboard' },
    description:
      'Tab focuses the list. Up, Down, Home and End move focus without changing selection and skip unavailable warehouses. Enter or Space selects the active option.',
    example:
      '<ListBox label="Warehouse" value={key} onValueChange={setKey}\n  options={options.map(item => ({ ...item, disabled: item.value === "kzn" }))}\n/>',
  }),
  refresh: guide.state({
    title: { ru: 'Обновление', en: 'Refresh' },
    description:
      'Keep the current options selectable during a refresh. Set busy to announce the update to assistive technology.',
    example:
      '<ListBox multiple busy={refreshing} label="Warehouses" options={options} value={keys} onValueChange={setKeys} />',
  }),
  loading: guide.state({
    title: { ru: 'Первая загрузка', en: 'Initial loading' },
    description:
      'Show placeholder rows until the first results arrive. Describe what is loading in `label`. Keep the status outside the region marked `aria-busy`.',
    example: '<ListBoxSkeleton label="Loading warehouses" />',
  }),
  empty: guide.state({
    title: { ru: 'Пустой результат', en: 'Empty results' },
    description:
      'When no warehouses match, keep search available and show a message in place of the list.',
    example: '<EmptyState size="compact" title="No warehouses found" />',
  }),
  error: guide.state({
    title: { ru: 'Ошибка загрузки', en: 'Loading error' },
    description:
      'If the user lacks permission, explain why the list is unavailable and omit the retry action.',
    example:
      '<LoadErrorState size="compact" title="Could not load warehouses" description="Access denied" />',
  }),
  retry: guide.state({
    title: { ru: 'Загрузка и повтор', en: 'Loading and retry' },
    description:
      'Skeletons appear after 200 ms. Until then, the previous empty or error message stays in place and retry is unavailable. Existing options remain selectable while the same query refreshes.',
    example: `<ListBox
  label="Warehouses"
  multiple
  options={warehouses}
  value={selected}
  onValueChange={setSelected}
  loadingState={request.state}
  loadErrorMessage={request.message}
  onRetry={reload}
/>`,
  }),
  serverSearch: guide.state({
    title: { ru: 'Серверный поиск', en: 'Server search' },
    description:
      'A server can match a warehouse code such as MSK to Moscow. While `resultsQuery` differs from the current input, previous options are disabled. After 200 ms, skeleton rows take their place. The app accepts only the latest response.',
    example: `<ListBox
  label="Warehouses"
  multiple
  options={response.items}
  value={selected}
  onValueChange={setSelected}
  query={query}
  resultsQuery={response.query}
  loadingState={request.state}
/>`,
  }),
  loadMore: guide.state({
    title: { ru: 'Дозагрузка', en: 'Loading more options' },
    description:
      'The list calls `onLoadMore` within two rows of the end or immediately if options leave room in the viewport. During `loadingMore`, three skeleton rows appear at the end. Existing options stay selectable. On `loadMoreError`, an error message appears below the list. Provide `onRetry` to offer a retry. Omit `onLoadMore` after the last page.',
    example: `<ListBox
  label="Warehouses"
  multiple
  options={warehouses}
  value={selected}
  onValueChange={setSelected}
  virtualized
  loadingState={page.state}
  onLoadMore={page.hasNext ? loadNextPage : undefined}
  onRetry={loadNextPage}
/>`,
  }),
} satisfies DocsStates

export const api = uiPages.ListBox
