import { collectionFields, searchFields } from './collectionDocs'
import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsTranslation, DocsStates } from './DocsText'
export const selectDocs = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Select позволяет выбрать одно или несколько значений из выпадающего списка.',
    en: 'Select lets users choose one or more values from a list that opens on demand.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { Select } from '@quarelle/ui'\n\nconst options = [\n  { value: 'msk', label: 'Москва' },\n  { value: 'kzn', label: 'Казань' },\n  { value: 'oms', label: 'Омск' },\n]\n\nfunction Warehouse() {\n  const [value, setValue] = useState<string | null>('msk')\n\n  return (\n    <Select\n      label=\"Склад\"\n      lang=\"ru\"\n      options={options}\n      value={value}\n      onValueChange={setValue}\n    />\n  )\n}"
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { Select } from '@quarelle/ui'\n\nconst options = [\n  { value: 'msk', label: 'Moscow' },\n  { value: 'kzn', label: 'Kazan' },\n  { value: 'oms', label: 'Omsk' },\n]\n\nfunction Warehouse() {\n  const [value, setValue] = useState<string | null>('msk')\n\n  return (\n    <Select\n      label=\"Warehouse\"\n      lang=\"en\"\n      options={options}\n      value={value}\n      onValueChange={setValue}\n    />\n  )\n}"
        }
      />
    ),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'При одиночном выборе список закрывается после нажатия на пункт. При множественном он остаётся открытым, чтобы можно было отметить ещё несколько пунктов. Поиск доступен в обоих режимах.',
    en: 'Choosing a single option closes the list. In multiple mode the list stays open for more selections. Search is available in both modes.',
  },
  variantCode: {
    ru: (
      <Source
        language="tsx"
        code={
          '<>\n  <Select label="Склад" lang="ru" options={options} value={value} onValueChange={setValue} />\n  <Select multiple label="Склады" lang="ru" options={options} value={keys} onValueChange={setKeys} />\n</>'
        }
      />
    ),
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
  longLabel: {
    title: { ru: 'Длинные названия пунктов', en: 'Long option labels' },
    description: {
      ru: 'Вынесите различие между похожими названиями в начало или в `end`. Чтобы прочитать сокращённое название до выбора, наведите на него указатель или перейдите к пункту стрелками. Escape скрывает подсказку. Следующее нажатие закрывает список.',
      en: 'Put the distinguishing detail first or show it in `end`. Hover over a clipped label or move to the option with the arrow keys to read it before selecting it. Escape dismisses the tooltip. Press Escape again to close the list.',
    },
    example: {
      ru: "<Select\n  label=\"Склад\"\n  value={warehouse}\n  onValueChange={setWarehouse}\n  options={[\n    { value: 'N', label: 'Московский распределительный центр — Север', record: 'Север' },\n    { value: 'S', label: 'Московский распределительный центр — Юг', record: 'Юг' },\n  ]}\n  getOptionContent={({ option }) => ({ end: option.record })}\n/>",
      en: "<Select\n  label=\"Warehouse\"\n  value={warehouse}\n  onValueChange={setWarehouse}\n  options={[\n    { value: 'N', label: 'London distribution centre — North terminal', record: 'North' },\n    { value: 'S', label: 'London distribution centre — South terminal', record: 'South' },\n  ]}\n  getOptionContent={({ option }) => ({ end: option.record })}\n/>",
    },
  },

  details: {
    title: { ru: 'Оформление пункта', en: 'Option content' },
    description: {
      ru: 'Добавьте адрес под названием склада, а код оставьте справа. После выбора в поле останутся код и название.',
      en: 'Show the address below the warehouse name and its code on the right. The field shows the code and name after selection.',
    },
    example: {
      ru: '<Select\n  label="Склад"\n  options={warehouses.map(record => ({ value: record.id, label: record.city, record }))}\n  value={value}\n  onValueChange={setValue}\n  getOptionContent={({ option }) => ({ description: option.record.address, end: option.record.code })}\n  getValueContent={({ option }) => ({ start: option.record.code })}\n/>',
      en: '<Select\n  label="Warehouse"\n  options={warehouses.map(record => ({ value: record.id, label: record.city, record }))}\n  value={value}\n  onValueChange={setValue}\n  getOptionContent={({ option }) => ({ description: option.record.address, end: option.record.code })}\n  getValueContent={({ option }) => ({ start: option.record.code })}\n/>',
    },
  },
  search: {
    title: { ru: 'Поиск', en: 'Search' },
    description: {
      ru: 'Поиск в открытом списке оставляет пункты, в названии которых есть введённый текст. Выбранные склады сохраняются, даже если совпадений нет. При закрытии списка запрос сбрасывается.',
      en: 'Search matches option labels in the open list. Selected warehouses stay selected even when nothing matches. Closing the list clears the query.',
    },
    example: {
      ru: '<Select multiple searchable label="Склады" lang="ru" options={options} value={keys} onValueChange={setKeys} />',
      en: '<Select multiple searchable label="Warehouses" lang="en" options={options} value={keys} onValueChange={setKeys} />',
    },
  },
  limits: {
    title: { ru: 'Ограничения выбора', en: 'Selection limits' },
    description: {
      ru: 'Чтобы заменить один из двух складов, снимите с него отметку и выберите другой. При достижении максимума добавить пункт нельзя. Поле проверяет минимум при выходе из него и при отправке формы.',
      en: 'To replace one of two warehouses, deselect it and choose another. At the maximum, further additions are blocked. The minimum is checked when focus leaves the field or the form is submitted.',
    },
    example: {
      ru: '<Select multiple searchable minSelected={2} maxSelected={2} label="Выберите два склада" lang="ru" options={options} value={keys} onValueChange={setKeys} />',
      en: '<Select multiple searchable minSelected={2} maxSelected={2} label="Select two warehouses" lang="en" options={options} value={keys} onValueChange={setKeys} />',
    },
  },
  longValues: {
    title: {
      ru: 'Длинные названия выбранных значений',
      en: 'Long selected values',
    },
    description: {
      ru: 'Если выбрано одно значение, длинное название сокращается с многоточием. Если значений несколько, поле показывает целые названия в порядке выбора. Счётчик `+N` указывает, сколько ещё скрыто. Если не помещается ни одно название, видно общее количество без плюса. Наведите указатель на поле или перейдите к нему клавишей Tab, чтобы прочитать и скопировать весь выбор.',
      en: 'A single selected name ends in an ellipsis if it does not fit. With several selections, the field shows whole names in selection order. The `+N` counter shows how many more are hidden. If no name fits, the field shows the total without a plus sign. Hover or tab to the field to read and copy the full selection.',
    },
    example: {
      ru: "<Select<string>\n  multiple\n  label=\"Склады\"\n  lang=\"ru\"\n  options={[\n    { value: 'north', label: 'Северный распределительный центр' },\n    { value: 'south', label: 'Южный распределительный центр' },\n  ]}\n  value={selected}\n  onValueChange={setSelected}\n/>",
      en: "<Select<string>\n  multiple\n  label=\"Warehouses\"\n  lang=\"en\"\n  options={[\n    { value: 'north', label: 'Northern distribution centre' },\n    { value: 'south', label: 'Southern distribution centre' },\n  ]}\n  value={selected}\n  onValueChange={setSelected}\n/>",
    },
  },
  overflow: {
    title: { ru: 'Изменение ширины поля', en: 'Resizing the field' },
    description: {
      ru: 'Длинная подпись переносится над полем. При изменении ширины поле пересчитывает число видимых названий. Счётчик остаётся рядом с последним видимым названием, а стрелка раскрытия — у правого края. Чтобы прочитать скрытые названия, можно также удерживать поле или счётчик полсекунды.',
      en: 'Long field labels wrap above the control. As the width changes, the field recalculates how many names fit. The counter stays beside the last visible name and the arrow stays at the right edge. You can also touch and hold the field or counter for half a second to read the hidden names.',
    },
    example: {
      ru: '<div style={{ maxWidth: 210 }}>\n  <Select multiple label="Склады для отгрузки выбранных товаров" lang="ru" options={options} value={keys} onValueChange={setKeys} />\n</div>',
      en: '<div style={{ maxWidth: 210 }}>\n  <Select multiple label="Warehouses for dispatching the selected items" lang="en" options={options} value={keys} onValueChange={setKeys} />\n</div>',
    },
  },
  largeList: {
    title: { ru: 'Длинный список', en: 'Large lists' },
    description: {
      ru: 'Для тысяч вариантов включите virtualized. При прокрутке список отрисовывает видимые строки с запасом и сохраняет активный пункт. Клавиша End переводит фокус на последний доступный склад.',
      en: 'Enable virtualized for thousands of options. The list renders a window of rows and keeps the active option mounted. End moves focus to the last available warehouse.',
    },
    example: {
      ru: '<Select multiple virtualized searchable label="Склады" lang="ru" options={options} value={keys} onValueChange={setKeys} />',
      en: '<Select multiple virtualized searchable label="Warehouses" lang="en" options={options} value={keys} onValueChange={setKeys} />',
    },
  },
  keyboard: {
    title: { ru: 'Клавиатура', en: 'Keyboard' },
    description: {
      ru: 'Откройте список клавишей Enter. Из поиска перейдите к пунктам стрелкой вниз. Стрелки вверх и вниз пропускают недоступные пункты. Enter и пробел меняют выбор сразу. Escape закрывает список и возвращает фокус на поле, сохраняя выбор.',
      en: 'Press Enter to open the list. From search, press Down to reach the options. Up and Down skip unavailable options. Enter and Space apply changes immediately. Escape keeps the selection and returns focus to the field.',
    },
    example: {
      ru: '<Select label="Склад" lang="ru" options={options.map(item => ({ ...item, disabled: item.value === "kzn" }))} value={value} onValueChange={setValue} />',
      en: '<Select label="Warehouse" lang="en" options={options.map(item => ({ ...item, disabled: item.value === "kzn" }))} value={value} onValueChange={setValue} />',
    },
  },
  request: {
    title: { ru: 'Загрузка и повтор', en: 'Loading and retry' },
    description: {
      ru: 'Скелеты появляются через 200 мс. До этого пустой результат или сообщение об ошибке остаётся на месте, а повтор уже недоступен. При обновлении того же запроса можно выбирать из загруженных вариантов.',
      en: 'Skeletons appear after 200 ms. Until then, the previous empty or error message stays in place and retry is unavailable. Existing options remain selectable while the same query refreshes.',
    },
    example: {
      ru: `<Select
  label="Склады"
  multiple
  options={warehouses}
  value={selected}
  onValueChange={setSelected}
  loadingState={request.state}
  loadErrorMessage={request.message}
  onRetry={reload}
/>`,
      en: `<Select
  label="Warehouses"
  multiple
  options={warehouses}
  value={selected}
  onValueChange={setSelected}
  loadingState={request.state}
  loadErrorMessage={request.message}
  onRetry={reload}
/>`,
    },
  },
  serverSearch: {
    title: { ru: 'Серверный поиск', en: 'Server search' },
    description: {
      ru: 'Сервер может искать по коду склада. Например, по MSK он вернёт «Москва». Пока `resultsQuery` отличается от запроса, прежние варианты недоступны. Через 200 мс их заменяют скелеты. Приложение принимает только последний ответ. Передайте выбранные склады в `selectedOptions`, чтобы сохранить подписи вне выдачи.',
      en: 'A server can match a warehouse code such as MSK to Moscow. While `resultsQuery` differs from the current input, previous options are disabled. After 200 ms, skeleton rows take their place. The app accepts only the latest response. Pass `selectedOptions` to keep labels for selections outside the results.',
    },
    example: {
      ru: `<Select
  label="Склады"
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
      en: `<Select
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
    },
  },
  loadMore: {
    title: { ru: 'Дозагрузка', en: 'Loading more options' },
    description: {
      ru: 'Когда до конца списка остаётся две строки, компонент вызывает `onLoadMore`. Если варианты не заполняют окно, запрос начинается сразу. Во время `loadingMore` в конце списка появляются три строки скелетов. Загруженные варианты можно выбирать. При `loadMoreError` под списком появится сообщение об ошибке. Передайте `onRetry`, чтобы предложить повтор. После последней страницы уберите `onLoadMore`.',
      en: 'The list calls `onLoadMore` within two rows of the end or immediately if options leave room in the viewport. During `loadingMore`, three skeleton rows appear at the end. Existing options stay selectable. On `loadMoreError`, an error message appears below the list. Provide `onRetry` to offer a retry. Omit `onLoadMore` after the last page.',
    },
    example: {
      ru: `<Select
  label="Склады"
  multiple
  options={warehouses}
  value={selected}
  onValueChange={setSelected}
  virtualized
  loadingState={page.state}
  onLoadMore={page.hasNext ? loadNextPage : undefined}
  onRetry={loadNextPage}
/>`,
      en: `<Select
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
    },
  },
  pending: {
    title: { ru: 'Сохранение выбора', en: 'Saving the selection' },
    description: {
      ru: 'Во время сохранения спиннер заменяет стрелку. При наведении или фокусе с клавиатуры стрелка возвращается. Выбранное значение остаётся видимым. Можно перемещаться по списку, но повторно изменить выбор нельзя. При ошибке приложение восстанавливает прежнее значение и сообщает об ошибке.',
      en: 'A spinner replaces the arrow while saving. Hover or focus the trigger with the keyboard to reveal the arrow. The selected value remains visible. Users can navigate the options but cannot change the selection again. If saving fails, the app restores the previous value and reports the error.',
    },
    example: {
      ru: `<Select
  label="Склады"
  multiple
  options={warehouses}
  value={selected}
  onValueChange={saveSelection}
  pending={saving}
/>`,
      en: `<Select
  label="Warehouses"
  multiple
  options={warehouses}
  value={selected}
  onValueChange={saveSelection}
  pending={saving}
/>`,
    },
  },
} satisfies DocsStates
export const api = {
  Select: {
    ...collectionFields,
    ...searchFields,

    label: [
      'Видимая подпись и доступное имя поля.',
      'Visible label and accessible name.',
    ],
    options: ['Варианты в порядке отображения.', 'Options in display order.'],
    value: [
      'Ключ или null для пустого поля. При multiple массив ключей.',
      'A key or null for an empty field. In multiple mode, an array of keys.',
    ],
    getOptionContent: [
      'Дополнения start и end и описание под подписью.',
      'Leading and trailing content and a description below the label.',
    ],
    getValueContent: [
      'Дополнение перед выбранной подписью в одиночном режиме.',
      'Leading content for a single selected value.',
    ],
    onValueChange: [
      'Получает новый ключ или массив ключей сразу при изменении выбора.',
      'Receives the new key or key array as soon as the selection changes.',
    ],
    multiple: [
      'Разрешает выбор нескольких пунктов.',
      'Allow multiple selections.',
      'false',
    ],
    searchable: [
      'Поиск по подписям внутри списка.',
      'Search labels in the popup.',
      'false',
    ],
    virtualized: [
      'Отрисовка видимой части списка с запасом.',
      'Render a window of rows with overscan.',
      'false',
    ],
    minSelected: [
      'Минимальное число выбранных пунктов при multiple.',
      'Minimum selection count in multiple mode.',
      '0',
    ],
    maxSelected: [
      'Максимальное число выбранных пунктов при multiple.',
      'Maximum selection count in multiple mode.',
    ],
    required: [
      'При multiple требуется хотя бы один пункт.',
      'Require at least one selection in multiple mode.',
      'false',
    ],
    lang: [
      'Язык поиска, подсказок и сообщений об ограничениях.',
      'Language for search, prompts and selection limits.',
      "'en'",
    ],
  },
  SelectOption: {
    value: [
      'Уникальный ключ. Строки, числа и логические значения различаются.',
      'Unique key. Strings, numbers and booleans are distinct.',
    ],
    label: [
      'Название для списка, поиска и закрытого поля.',
      'Label for the list, search and closed field.',
    ],
    disabled: [
      'Запрещает выбор пункта.',
      'Prevent selecting this option.',
      'false',
    ],
    record: ['Исходная запись приложения.', 'Original application record.'],
  },
} satisfies ApiSections
