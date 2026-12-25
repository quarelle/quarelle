import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsTranslation, DocsStates } from './DocsText'
import markdown from '../../../docs/ui-kit/components/Combobox.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const comboboxDocs = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'Combobox lets users type in the field to find and select one or more options from a list.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { Combobox } from '@quarelle/ui'\n\nconst options = [\n  { value: 'msk', label: 'Moscow' },\n  { value: 'kzn', label: 'Kazan' },\n  { value: 'oms', label: 'Omsk' },\n]\n\nfunction Warehouse() {\n  const [value, setValue] = useState<string | null>('msk')\n\n  return (\n    <Combobox\n      label=\"Warehouse\"\n      lang=\"en\"\n      options={options}\n      value={value}\n      onValueChange={setValue}\n    />\n  )\n}"
        }
      />
    ),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'Single selection displays the chosen label in the field. In `multiple` mode the list stays open and selected values appear as tags in the field.',
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { Combobox } from '@quarelle/ui'\n\nconst options = [\n  { value: 'msk', label: 'Moscow' },\n  { value: 'kzn', label: 'Kazan' },\n  { value: 'oms', label: 'Omsk' },\n]\n\nfunction Warehouse() {\n  const [keys, setKeys] = useState<string[]>(['msk', 'kzn'])\n\n  return (\n    <Combobox\n      multiple\n      label=\"Warehouses\"\n      lang=\"en\"\n      options={options}\n      value={keys}\n      onValueChange={setKeys}\n    />\n  )\n}"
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
      "<Combobox\n  label=\"Warehouse\"\n  value={warehouse}\n  onValueChange={setWarehouse}\n  options={[\n    { value: 'N', label: 'London distribution centre — North terminal', record: 'North' },\n    { value: 'S', label: 'London distribution centre — South terminal', record: 'South' },\n  ]}\n  getOptionContent={({ option }) => ({ end: option.record })}\n/>",
  }),

  details: guide.state({
    title: { ru: 'Оформление пункта', en: 'Option content' },
    description:
      'Show the address below the warehouse name and its code on the right. The field shows the code and name after selection.',
    example:
      '<Combobox\n  label="Warehouse"\n  options={warehouses.map(record => ({ value: record.id, label: record.city, record }))}\n  value={value}\n  onValueChange={setValue}\n  getOptionContent={({ option }) => ({ description: option.record.address, end: option.record.code })}\n  getValueContent={({ option }) => ({ start: option.record.code })}\n/>',
  }),
  single: guide.state({
    title: { ru: 'Поиск и очистка', en: 'Search and clearing' },
    description:
      'The clear button resets the selection immediately. If you erase the text, the selection clears when you leave the field. Press Escape before leaving to restore the previous label. After clearing, Enter selects nothing until you hover over an option, press an arrow key or start a new search.',
    example:
      '<Combobox\n  label="Warehouse"\n  lang="en"\n  options={options}\n  value={value}\n  onValueChange={setValue}\n/>',
  }),
  multiple: guide.state({
    title: { ru: 'Удаление тегов', en: 'Removing tags' },
    description:
      'On focus, the field expands to three rows and then scrolls. The field’s clear button resets the query and keeps the selection. Each tag’s remove button removes one warehouse. In an empty input, press Backspace to focus the last removable tag and press it again to remove the tag. Focus stays on the tag until the application removes it, then moves to an adjacent remove button or back to search if none remain. Holding Enter does not remove more tags.',
    example:
      '<Combobox\n  multiple\n  label="Warehouses"\n  lang="en"\n  options={options}\n  value={keys}\n  onValueChange={setKeys}\n/>',
  }),
  fixed: guide.state({
    title: { ru: 'Закреплённые значения', en: 'Fixed values' },
    description:
      'Omsk is already selected and disabled. Kazan can be added but cannot be removed afterwards. In `multiple` mode, `disabled` prevents changing an option, while `removable: false` allows adding it once. The application can update either value.',
    example:
      '<Combobox\n  multiple\n  label="Warehouses"\n  lang="en"\n  options={options.map(item => ({\n    ...item,\n    disabled: item.value === \'oms\',\n    removable: item.value !== \'kzn\',\n  }))}\n  value={keys}\n  onValueChange={setKeys}\n/>',
  }),
  limits: guide.state({
    title: { ru: 'Ограничения выбора', en: 'Selection limits' },
    description:
      'Choose two or three warehouses. At the maximum, remove a selection to choose another. Fixed values count toward the limit. The field checks the minimum on blur and form submission.',
    example:
      '<Combobox\n  multiple\n  label="Warehouses"\n  lang="en"\n  minSelected={2}\n  maxSelected={3}\n  options={options}\n  value={keys}\n  onValueChange={setKeys}\n/>',
  }),
  longValues: guide.state({
    title: {
      ru: 'Длинные названия выбранных значений',
      en: 'Long selected values',
    },
    description:
      'Hover over the collapsed field to read hidden names. When none of several selected names fits, the field shows the total count. In single mode, the text scrolls with the caret during editing. In multiple mode, press ← in the empty search field. The arrow keys move between remove buttons and clipped fixed tags, revealing the full label on focus. Backspace from the empty input only targets a remove button.',
    example:
      "<Combobox<string>\n  multiple\n  label=\"Warehouses\"\n  lang=\"en\"\n  options={[\n    { value: 'north', label: 'Northern distribution centre' },\n    { value: 'south', label: 'Southern distribution centre', removable: false },\n  ]}\n  value={warehouses}\n  onValueChange={setWarehouses}\n/>",
  }),
  overflow: guide.state({
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description:
      'Long labels wrap above the field. If the names do not fit on one line, a counter shows how many are hidden. Hover over the field or touch and hold the field or counter for half a second to read all selected names without opening search. Tap to search and show the tags. After three lines the field scrolls vertically.',
    example:
      '<Combobox\n  multiple\n  label="Warehouses for dispatching the selected items"\n  lang="en"\n  options={warehouses}\n  value={keys}\n  onValueChange={setKeys}\n/>',
  }),
  largeList: guide.state({
    title: { ru: 'Длинный список', en: 'Large list' },
    description:
      'Only rows near the viewport are rendered for the 10,000 warehouses. Search still covers the full list.',
    example:
      '<Combobox\n  label="Warehouse"\n  lang="en"\n  virtualized\n  options={warehouses}\n  value={value}\n  onValueChange={setValue}\n/>',
  }),
  request: guide.state({
    title: { ru: 'Загрузка и повтор', en: 'Loading and retry' },
    description:
      'Skeletons appear after 200 ms. Until then, the previous empty or error message stays in place and retry is unavailable. Existing options remain selectable while the same query refreshes.',
    example: `<Combobox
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
    example: `<Combobox
  label="Warehouses"
  multiple
  options={response.items}
  value={selected}
  onValueChange={setSelected}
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
    example: `<Combobox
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
      'A spinner appears to the right of the value while saving. In multiple mode you can still search and clear the query. Users can navigate the options but cannot change the selection again. If saving fails, the app restores the previous value and reports the error.',
    example: `<Combobox
  label="Warehouses"
  multiple
  options={warehouses}
  value={selected}
  onValueChange={saveSelection}
  pending={saving}
/>`,
  }),
} satisfies DocsStates

export const api = uiPages.Combobox
