import { collectionFields, searchFields } from './collectionDocs'
import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsTranslation, DocsStates } from './DocsText'
export const comboboxDocs = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Combobox позволяет найти вариант по тексту в поле и выбрать одно или несколько значений из списка.',
    en: 'Combobox lets users type in the field to find and select one or more options from a list.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { Combobox } from '@quarelle/ui'\n\nconst options = [\n  { value: 'msk', label: 'Москва' },\n  { value: 'kzn', label: 'Казань' },\n  { value: 'oms', label: 'Омск' },\n]\n\nfunction Warehouse() {\n  const [value, setValue] = useState<string | null>('msk')\n\n  return (\n    <Combobox\n      label=\"Склад\"\n      lang=\"ru\"\n      options={options}\n      value={value}\n      onValueChange={setValue}\n    />\n  )\n}"
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { Combobox } from '@quarelle/ui'\n\nconst options = [\n  { value: 'msk', label: 'Moscow' },\n  { value: 'kzn', label: 'Kazan' },\n  { value: 'oms', label: 'Omsk' },\n]\n\nfunction Warehouse() {\n  const [value, setValue] = useState<string | null>('msk')\n\n  return (\n    <Combobox\n      label=\"Warehouse\"\n      lang=\"en\"\n      options={options}\n      value={value}\n      onValueChange={setValue}\n    />\n  )\n}"
        }
      />
    ),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'При одиночном выборе поле показывает название выбранного пункта. В режиме `multiple` список остаётся открытым, а выбранные значения появляются в поле в виде тегов.',
    en: 'Single selection displays the chosen label in the field. In `multiple` mode the list stays open and selected values appear as tags in the field.',
  },
  variantCode: {
    ru: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { Combobox } from '@quarelle/ui'\n\nconst options = [\n  { value: 'msk', label: 'Москва' },\n  { value: 'kzn', label: 'Казань' },\n  { value: 'oms', label: 'Омск' },\n]\n\nfunction Warehouse() {\n  const [keys, setKeys] = useState<string[]>(['msk', 'kzn'])\n\n  return (\n    <Combobox\n      multiple\n      label=\"Склады\"\n      lang=\"ru\"\n      options={options}\n      value={keys}\n      onValueChange={setKeys}\n    />\n  )\n}"
        }
      />
    ),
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
  longLabel: {
    title: { ru: 'Длинные названия пунктов', en: 'Long option labels' },
    description: {
      ru: 'Вынесите различие между похожими названиями в начало или в `end`. Чтобы прочитать сокращённое название до выбора, наведите на него указатель или перейдите к пункту стрелками. Escape скрывает подсказку. Следующее нажатие закрывает список.',
      en: 'Put the distinguishing detail first or show it in `end`. Hover over a clipped label or move to the option with the arrow keys to read it before selecting it. Escape dismisses the tooltip. Press Escape again to close the list.',
    },
    example: {
      ru: "<Combobox\n  label=\"Склад\"\n  value={warehouse}\n  onValueChange={setWarehouse}\n  options={[\n    { value: 'N', label: 'Московский распределительный центр — Север', record: 'Север' },\n    { value: 'S', label: 'Московский распределительный центр — Юг', record: 'Юг' },\n  ]}\n  getOptionContent={({ option }) => ({ end: option.record })}\n/>",
      en: "<Combobox\n  label=\"Warehouse\"\n  value={warehouse}\n  onValueChange={setWarehouse}\n  options={[\n    { value: 'N', label: 'London distribution centre — North terminal', record: 'North' },\n    { value: 'S', label: 'London distribution centre — South terminal', record: 'South' },\n  ]}\n  getOptionContent={({ option }) => ({ end: option.record })}\n/>",
    },
  },

  details: {
    title: { ru: 'Оформление пункта', en: 'Option content' },
    description: {
      ru: 'Добавьте адрес под названием склада, а код оставьте справа. После выбора в поле останутся код и название.',
      en: 'Show the address below the warehouse name and its code on the right. The field shows the code and name after selection.',
    },
    example: {
      ru: '<Combobox\n  label="Склад"\n  options={warehouses.map(record => ({ value: record.id, label: record.city, record }))}\n  value={value}\n  onValueChange={setValue}\n  getOptionContent={({ option }) => ({ description: option.record.address, end: option.record.code })}\n  getValueContent={({ option }) => ({ start: option.record.code })}\n/>',
      en: '<Combobox\n  label="Warehouse"\n  options={warehouses.map(record => ({ value: record.id, label: record.city, record }))}\n  value={value}\n  onValueChange={setValue}\n  getOptionContent={({ option }) => ({ description: option.record.address, end: option.record.code })}\n  getValueContent={({ option }) => ({ start: option.record.code })}\n/>',
    },
  },
  single: {
    title: { ru: 'Поиск и очистка', en: 'Search and clearing' },
    description: {
      ru: 'Крестик сразу сбрасывает выбор. Если стереть текст вручную, выбор сбросится при выходе из поля. До выхода Escape вернёт прежнюю подпись. После очистки Enter ничего не выбирает, пока вы не наведёте указатель на пункт, не нажмёте стрелку или не начнёте новый поиск.',
      en: 'The clear button resets the selection immediately. If you erase the text, the selection clears when you leave the field. Press Escape before leaving to restore the previous label. After clearing, Enter selects nothing until you hover over an option, press an arrow key or start a new search.',
    },
    example: {
      ru: '<Combobox\n  label="Склад"\n  lang="ru"\n  options={options}\n  value={value}\n  onValueChange={setValue}\n/>',
      en: '<Combobox\n  label="Warehouse"\n  lang="en"\n  options={options}\n  value={value}\n  onValueChange={setValue}\n/>',
    },
  },
  multiple: {
    title: { ru: 'Удаление тегов', en: 'Removing tags' },
    description: {
      ru: 'При фокусе поле раскрывается до трёх строк, затем прокручивается. Крестик в конце поля очищает поиск и сохраняет выбор. Крестик тега убирает один склад. В пустом поле нажмите Backspace, чтобы перейти к последнему доступному тегу, затем ещё раз, чтобы удалить его. Пока приложение сохраняет тег в выборе, фокус остаётся на нём. После удаления фокус переходит на соседнюю кнопку или возвращается в поиск, если кнопок больше нет. Удержание Enter не удаляет следующие теги.',
      en: 'On focus, the field expands to three rows and then scrolls. The field’s clear button resets the query and keeps the selection. Each tag’s remove button removes one warehouse. In an empty input, press Backspace to focus the last removable tag and press it again to remove the tag. Focus stays on the tag until the application removes it, then moves to an adjacent remove button or back to search if none remain. Holding Enter does not remove more tags.',
    },
    example: {
      ru: '<Combobox\n  multiple\n  label="Склады"\n  lang="ru"\n  options={options}\n  value={keys}\n  onValueChange={setKeys}\n/>',
      en: '<Combobox\n  multiple\n  label="Warehouses"\n  lang="en"\n  options={options}\n  value={keys}\n  onValueChange={setKeys}\n/>',
    },
  },
  fixed: {
    title: { ru: 'Закреплённые значения', en: 'Fixed values' },
    description: {
      ru: 'Омск уже выбран и недоступен. Казань можно добавить, но после выбора она останется в списке. В режиме `multiple` свойство `disabled` запрещает менять выбор пункта, а `removable: false` разрешает добавить его один раз. В обоих случаях изменить закреплённый набор может приложение.',
      en: 'Omsk is already selected and disabled. Kazan can be added but cannot be removed afterwards. In `multiple` mode, `disabled` prevents changing an option, while `removable: false` allows adding it once. The application can update either value.',
    },
    example: {
      ru: '<Combobox\n  multiple\n  label="Склады"\n  lang="ru"\n  options={options.map(item => ({\n    ...item,\n    disabled: item.value === \'oms\',\n    removable: item.value !== \'kzn\',\n  }))}\n  value={keys}\n  onValueChange={setKeys}\n/>',
      en: '<Combobox\n  multiple\n  label="Warehouses"\n  lang="en"\n  options={options.map(item => ({\n    ...item,\n    disabled: item.value === \'oms\',\n    removable: item.value !== \'kzn\',\n  }))}\n  value={keys}\n  onValueChange={setKeys}\n/>',
    },
  },
  limits: {
    title: { ru: 'Ограничения выбора', en: 'Selection limits' },
    description: {
      ru: 'Выберите от двух до трёх складов. При достижении максимума можно снять отметку и выбрать другой склад. Закреплённые значения тоже входят в лимит. Поле проверяет минимум при выходе и отправке формы.',
      en: 'Choose two or three warehouses. At the maximum, remove a selection to choose another. Fixed values count toward the limit. The field checks the minimum on blur and form submission.',
    },
    example: {
      ru: '<Combobox\n  multiple\n  label="Склады"\n  lang="ru"\n  minSelected={2}\n  maxSelected={3}\n  options={options}\n  value={keys}\n  onValueChange={setKeys}\n/>',
      en: '<Combobox\n  multiple\n  label="Warehouses"\n  lang="en"\n  minSelected={2}\n  maxSelected={3}\n  options={options}\n  value={keys}\n  onValueChange={setKeys}\n/>',
    },
  },
  longValues: {
    title: {
      ru: 'Длинные названия выбранных значений',
      en: 'Long selected values',
    },
    description: {
      ru: 'Наведите указатель на свёрнутое поле, чтобы прочитать скрытые названия. Если из нескольких названий не помещается ни одно, поле показывает общее количество. В одиночном режиме текст при редактировании прокручивается за кареткой. При множественном выборе нажмите ← в пустом поиске. Стрелки перемещают фокус между кнопками удаления и обрезанными закреплёнными тегами. При фокусе на подписи видно полное название. Backspace из поиска переходит только на кнопку удаления.',
      en: 'Hover over the collapsed field to read hidden names. When none of several selected names fits, the field shows the total count. In single mode, the text scrolls with the caret during editing. In multiple mode, press ← in the empty search field. The arrow keys move between remove buttons and clipped fixed tags, revealing the full label on focus. Backspace from the empty input only targets a remove button.',
    },
    example: {
      ru: "<Combobox<string>\n  multiple\n  label=\"Склады\"\n  lang=\"ru\"\n  options={[\n    { value: 'north', label: 'Северный распределительный центр' },\n    { value: 'south', label: 'Южный распределительный центр', removable: false },\n  ]}\n  value={warehouses}\n  onValueChange={setWarehouses}\n/>",
      en: "<Combobox<string>\n  multiple\n  label=\"Warehouses\"\n  lang=\"en\"\n  options={[\n    { value: 'north', label: 'Northern distribution centre' },\n    { value: 'south', label: 'Southern distribution centre', removable: false },\n  ]}\n  value={warehouses}\n  onValueChange={setWarehouses}\n/>",
    },
  },
  overflow: {
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description: {
      ru: 'Длинная подпись переносится над полем. Когда все названия не помещаются в одну строку, счётчик показывает число скрытых значений. Чтобы прочитать все названия без открытия поиска, наведите указатель на поле или удерживайте поле либо счётчик полсекунды. Короткое касание открывает поиск и показывает теги. После трёх строк появляется вертикальная прокрутка.',
      en: 'Long labels wrap above the field. If the names do not fit on one line, a counter shows how many are hidden. Hover over the field or touch and hold the field or counter for half a second to read all selected names without opening search. Tap to search and show the tags. After three lines the field scrolls vertically.',
    },
    example: {
      ru: '<Combobox\n  multiple\n  label="Склады для отгрузки выбранных товаров"\n  lang="ru"\n  options={warehouses}\n  value={keys}\n  onValueChange={setKeys}\n/>',
      en: '<Combobox\n  multiple\n  label="Warehouses for dispatching the selected items"\n  lang="en"\n  options={warehouses}\n  value={keys}\n  onValueChange={setKeys}\n/>',
    },
  },
  largeList: {
    title: { ru: 'Длинный список', en: 'Large list' },
    description: {
      ru: 'В списке из 10 000 складов отрисовываются только строки рядом с видимой областью. Поиск работает по всему списку.',
      en: 'Only rows near the viewport are rendered for the 10,000 warehouses. Search still covers the full list.',
    },
    example: {
      ru: '<Combobox\n  label="Склад"\n  lang="ru"\n  virtualized\n  options={warehouses}\n  value={value}\n  onValueChange={setValue}\n/>',
      en: '<Combobox\n  label="Warehouse"\n  lang="en"\n  virtualized\n  options={warehouses}\n  value={value}\n  onValueChange={setValue}\n/>',
    },
  },
  request: {
    title: { ru: 'Загрузка и повтор', en: 'Loading and retry' },
    description: {
      ru: 'Скелеты появляются через 200 мс. До этого пустой результат или сообщение об ошибке остаётся на месте, а повтор уже недоступен. При обновлении того же запроса можно выбирать из загруженных вариантов.',
      en: 'Skeletons appear after 200 ms. Until then, the previous empty or error message stays in place and retry is unavailable. Existing options remain selectable while the same query refreshes.',
    },
    example: {
      ru: `<Combobox
  label="Склады"
  multiple
  options={warehouses}
  value={selected}
  onValueChange={setSelected}
  loadingState={request.state}
  loadErrorMessage={request.message}
  onRetry={reload}
/>`,
      en: `<Combobox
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
      ru: `<Combobox
  label="Склады"
  multiple
  options={response.items}
  value={selected}
  onValueChange={setSelected}
  onQueryChange={search}
  selectedOptions={selectedWarehouses}
  resultsQuery={response.query}
  loadingState={request.state}
/>`,
      en: `<Combobox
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
    },
  },
  loadMore: {
    title: { ru: 'Дозагрузка', en: 'Loading more options' },
    description: {
      ru: 'Когда до конца списка остаётся две строки, компонент вызывает `onLoadMore`. Если варианты не заполняют окно, запрос начинается сразу. Во время `loadingMore` в конце списка появляются три строки скелетов. Загруженные варианты можно выбирать. При `loadMoreError` под списком появится сообщение об ошибке. Передайте `onRetry`, чтобы предложить повтор. После последней страницы уберите `onLoadMore`.',
      en: 'The list calls `onLoadMore` within two rows of the end or immediately if options leave room in the viewport. During `loadingMore`, three skeleton rows appear at the end. Existing options stay selectable. On `loadMoreError`, an error message appears below the list. Provide `onRetry` to offer a retry. Omit `onLoadMore` after the last page.',
    },
    example: {
      ru: `<Combobox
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
      en: `<Combobox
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
      ru: 'Во время сохранения спиннер появляется справа от значения. В режиме multiple можно продолжать поиск и очищать запрос. Можно перемещаться по списку, но повторно изменить выбор нельзя. При ошибке приложение восстанавливает прежнее значение и сообщает об ошибке.',
      en: 'A spinner appears to the right of the value while saving. In multiple mode you can still search and clear the query. Users can navigate the options but cannot change the selection again. If saving fails, the app restores the previous value and reports the error.',
    },
    example: {
      ru: `<Combobox
  label="Склады"
  multiple
  options={warehouses}
  value={selected}
  onValueChange={saveSelection}
  pending={saving}
/>`,
      en: `<Combobox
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
  Combobox: {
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
      'Получает ключ, null при очистке или массив ключей при multiple.',
      'Receives a key, null on clear, or an array of keys in multiple mode.',
    ],
    multiple: [
      'Разрешает выбор нескольких пунктов.',
      'Allow multiple selections.',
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
  ComboboxOption: {
    removable: [
      'При multiple значение false запрещает снять выбранный пункт.',
      'In multiple mode, false prevents removing a selected item.',
      'true',
    ],
    value: [
      'Уникальный ключ. Строки, числа и логические значения различаются.',
      'Unique key. Strings, numbers and booleans are distinct.',
    ],
    label: [
      'Название для списка, поиска и закрытого поля.',
      'Label for the list, search and closed field.',
    ],
    disabled: [
      'Запрещает выбрать пункт или снять его отметку.',
      'Prevent selecting or deselecting this option.',
      'false',
    ],
    record: ['Исходная запись приложения.', 'Original application record.'],
  },
} satisfies ApiSections
