import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsTranslation, DocsStates } from './DocsText'
import markdown from '../../../docs/ui-kit/components/Select.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const selectDocs = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'Select lets users choose one or more values from a list that opens on demand.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { Select } from '@quarelle/ui'\n\nconst options = [\n  { value: 'msk', label: 'Moscow' },\n  { value: 'kzn', label: 'Kazan' },\n  { value: 'oms', label: 'Omsk' },\n]\n\nfunction Warehouse() {\n  const [value, setValue] = useState<string | null>('msk')\n\n  return (\n    <Select\n      label=\"Warehouse\"\n      lang=\"en\"\n      options={options}\n      value={value}\n      onValueChange={setValue}\n    />\n  )\n}"
        }
      />
    ),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'Choosing a single option closes the list. In multiple mode the list stays open for more selections. Search is available in both modes.',
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: (
      <Source
        language="tsx"
        code={
          '<>\n  <Select label="Warehouse" lang="en" options={options} value={value} onValueChange={setValue} />\n  <Select multiple label="Warehouses" lang="en" options={options} value={keys} onValueChange={setKeys} />\n</>'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  longLabel: guide.state({
    title: { ru: 'Длинные названия пунктов', en: 'Long option labels' },
    description:
      'Put the distinguishing detail first or show it in `end`. Hover over a clipped label or move to the option with the arrow keys to read it before selecting it. Escape dismisses the tooltip. Press Escape again to close the list.',
    example:
      "<Select\n  label=\"Warehouse\"\n  value={warehouse}\n  onValueChange={setWarehouse}\n  options={[\n    { value: 'N', label: 'London distribution centre — North terminal', record: 'North' },\n    { value: 'S', label: 'London distribution centre — South terminal', record: 'South' },\n  ]}\n  getOptionContent={({ option }) => ({ end: option.record })}\n/>",
  }),

  details: guide.state({
    title: { ru: 'Оформление пункта', en: 'Option content' },
    description:
      'Show the address below the warehouse name and its code on the right. The field shows the code and name after selection.',
    example:
      '<Select\n  label="Warehouse"\n  options={warehouses.map(record => ({ value: record.id, label: record.city, record }))}\n  value={value}\n  onValueChange={setValue}\n  getOptionContent={({ option }) => ({ description: option.record.address, end: option.record.code })}\n  getValueContent={({ option }) => ({ start: option.record.code })}\n/>',
  }),
  search: guide.state({
    title: { ru: 'Поиск', en: 'Search' },
    description:
      'Search matches option labels in the open list. Selected warehouses stay selected even when nothing matches. Closing the list clears the query.',
    example:
      '<Select multiple searchable label="Warehouses" lang="en" options={options} value={keys} onValueChange={setKeys} />',
  }),
  limits: guide.state({
    title: { ru: 'Ограничения выбора', en: 'Selection limits' },
    description:
      'To replace one of two warehouses, deselect it and choose another. At the maximum, further additions are blocked. The minimum is checked when focus leaves the field or the form is submitted.',
    example:
      '<Select multiple searchable minSelected={2} maxSelected={2} label="Select two warehouses" lang="en" options={options} value={keys} onValueChange={setKeys} />',
  }),
  longValues: guide.state({
    title: {
      ru: 'Длинные названия выбранных значений',
      en: 'Long selected values',
    },
    description:
      'A single selected name ends in an ellipsis if it does not fit. With several selections, the field shows whole names in selection order. The `+N` counter shows how many more are hidden. If no name fits, the field shows the total without a plus sign. Hover or tab to the field to read and copy the full selection.',
    example:
      "<Select<string>\n  multiple\n  label=\"Warehouses\"\n  lang=\"en\"\n  options={[\n    { value: 'north', label: 'Northern distribution centre' },\n    { value: 'south', label: 'Southern distribution centre' },\n  ]}\n  value={selected}\n  onValueChange={setSelected}\n/>",
  }),
  overflow: guide.state({
    title: { ru: 'Изменение ширины поля', en: 'Resizing the field' },
    description:
      'Long field labels wrap above the control. As the width changes, the field recalculates how many names fit. The counter stays beside the last visible name and the arrow stays at the right edge. You can also touch and hold the field or counter for half a second to read the hidden names.',
    example:
      '<div style={{ maxWidth: 210 }}>\n  <Select multiple label="Warehouses for dispatching the selected items" lang="en" options={options} value={keys} onValueChange={setKeys} />\n</div>',
  }),
  largeList: guide.state({
    title: { ru: 'Длинный список', en: 'Large lists' },
    description:
      'Enable virtualized for thousands of options. The list renders a window of rows and keeps the active option mounted. End moves focus to the last available warehouse.',
    example:
      '<Select multiple virtualized searchable label="Warehouses" lang="en" options={options} value={keys} onValueChange={setKeys} />',
  }),
  keyboard: guide.state({
    title: { ru: 'Клавиатура', en: 'Keyboard' },
    description:
      'Press Enter to open the list. From search, press Down to reach the options. Up and Down skip unavailable options. Enter and Space apply changes immediately. Escape keeps the selection and returns focus to the field.',
    example:
      '<Select label="Warehouse" lang="en" options={options.map(item => ({ ...item, disabled: item.value === "kzn" }))} value={value} onValueChange={setValue} />',
  }),
  request: guide.state({
    title: { ru: 'Загрузка и повтор', en: 'Loading and retry' },
    description:
      'Skeletons appear after 200 ms. Until then, the previous empty or error message stays in place and retry is unavailable. Existing options remain selectable while the same query refreshes.',
    example: `<Select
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
      'A server can match a warehouse code such as MSK to Moscow. While `resultsQuery` differs from the current input, previous options are disabled. After 200 ms, skeleton rows take their place. The app accepts only the latest response. Pass `selectedOptions` to keep labels for selections outside the results.',
    example: `<Select
  label="Warehouses"
  multiple
  options={response.items}
  value={selected}
  onValueChange={setSelected}
  searchable
  onQueryChange={search}
  selectedOptions={selectedWarehouses}
  resultsQuery={response.query}
  loadingState={request.state}
/>`,
  }),
  loadMore: guide.state({
    title: { ru: 'Дозагрузка', en: 'Loading more options' },
    description:
      'The list calls `onLoadMore` within two rows of the end or immediately if options leave room in the viewport. During `loadingMore`, three skeleton rows appear at the end. Existing options stay selectable. On `loadMoreError`, an error message appears below the list. Provide `onRetry` to offer a retry. Omit `onLoadMore` after the last page.',
    example: `<Select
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
  pending: guide.state({
    title: { ru: 'Сохранение выбора', en: 'Saving the selection' },
    description:
      'A spinner replaces the arrow while saving. Hover or focus the trigger with the keyboard to reveal the arrow. The selected value remains visible. Users can navigate the options but cannot change the selection again. If saving fails, the app restores the previous value and reports the error.',
    example: `<Select
  label="Warehouses"
  multiple
  options={warehouses}
  value={selected}
  onValueChange={saveSelection}
  pending={saving}
/>`,
  }),
} satisfies DocsStates

export const api = uiPages.Select
