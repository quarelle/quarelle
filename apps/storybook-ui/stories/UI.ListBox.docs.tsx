import { collectionFields } from './collectionDocs'
import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsTranslation, DocsStates } from './DocsText'
export const listDocs = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'ListBox позволяет выбрать один или несколько пунктов из списка, который остаётся на экране после выбора.',
    en: 'ListBox lets users choose one or more options from a list that stays visible after selection.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { ListBox } from '@quarelle/ui'\n\nconst options = [\n  { value: 'msk', label: 'Москва' },\n  { value: 'kzn', label: 'Казань' },\n  { value: 'oms', label: 'Омск' },\n]\n\nfunction Warehouse() {\n  const [value, setValue] = useState('msk')\n  return (\n    <ListBox\n      label=\"Склад\"\n      options={options}\n      value={value}\n      onValueChange={setValue}\n    />\n  )\n}"
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { ListBox } from '@quarelle/ui'\n\nconst options = [\n  { value: 'msk', label: 'Moscow' },\n  { value: 'kzn', label: 'Kazan' },\n  { value: 'oms', label: 'Omsk' },\n]\n\nfunction Warehouse() {\n  const [value, setValue] = useState('msk')\n  return (\n    <ListBox\n      label=\"Warehouse\"\n      options={options}\n      value={value}\n      onValueChange={setValue}\n    />\n  )\n}"
        }
      />
    ),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'Для одного склада передайте ключ или null. Для нескольких включите multiple и передайте массив ключей. Подпись над списком должна объяснять, сколько пунктов можно выбрать. Чтобы прочитать сокращённое название без выбора, наведите на него указатель или удерживайте полсекунды.',
    en: 'Pass a key or null for a single warehouse. Set multiple and pass an array of keys for several warehouses. Tell users how many options they can select above the list. Hover over a clipped label or touch and hold it for half a second to read it without selecting the option.',
  },
  variantCode: {
    ru: (
      <Source
        language="tsx"
        code={
          '<ListBox label="Склад" options={options} value={key} onValueChange={setKey} />\n<ListBox multiple label="Склады" options={options} value={keys} onValueChange={setKeys} />'
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          '<ListBox label="Warehouse" options={options} value={key} onValueChange={setKey} />\n<ListBox multiple label="Warehouses" options={options} value={keys} onValueChange={setKeys} />'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  longLabel: {
    title: { ru: 'Длинные названия пунктов', en: 'Long option labels' },
    description: {
      ru: 'Вынесите различие между похожими названиями в начало или в `end`. Чтобы прочитать сокращённое название до выбора, наведите на него указатель или перейдите к пункту стрелками. Escape скрывает подсказку.',
      en: 'Put the distinguishing detail first or show it in `end`. Hover over a clipped label or move to the option with the arrow keys to read it before selecting it. Escape dismisses the tooltip.',
    },
    example: {
      ru: "<ListBox\n  label=\"Склад\"\n  value={warehouse}\n  onValueChange={setWarehouse}\n  options={[\n    { value: 'N', label: 'Московский распределительный центр — Север', record: 'Север' },\n    { value: 'S', label: 'Московский распределительный центр — Юг', record: 'Юг' },\n  ]}\n  getOptionContent={({ option }) => ({ end: option.record })}\n/>",
      en: "<ListBox\n  label=\"Warehouse\"\n  value={warehouse}\n  onValueChange={setWarehouse}\n  options={[\n    { value: 'N', label: 'London distribution centre — North terminal', record: 'North' },\n    { value: 'S', label: 'London distribution centre — South terminal', record: 'South' },\n  ]}\n  getOptionContent={({ option }) => ({ end: option.record })}\n/>",
    },
  },

  details: {
    title: { ru: 'Оформление пункта', en: 'Option content' },
    description: {
      ru: 'Добавьте адрес под названием склада, а код оставьте справа.',
      en: 'Show the address below the warehouse name and its code on the right.',
    },
    example: {
      ru: '<ListBox\n  label="Склад"\n  options={warehouses.map(record => ({ value: record.id, label: record.city, record }))}\n  value={value}\n  onValueChange={setValue}\n  getOptionContent={({ option }) => ({ description: option.record.address, end: option.record.code })}\n/>',
      en: '<ListBox\n  label="Warehouse"\n  options={warehouses.map(record => ({ value: record.id, label: record.city, record }))}\n  value={value}\n  onValueChange={setValue}\n  getOptionContent={({ option }) => ({ description: option.record.address, end: option.record.code })}\n/>',
    },
  },
  search: {
    title: { ru: 'Поиск', en: 'Search' },
    description: {
      ru: 'Фильтруйте options в приложении и храните выбранные ключи отдельно от результатов. query подсвечивает совпадения. Очистите поиск, чтобы снова увидеть скрытые отметки.',
      en: 'Filter options in the application and keep selected keys separate from the results. The query highlights matches. Clear the search to reveal hidden selections.',
    },
    example: {
      ru: 'const [query, setQuery] = useState(\'\')\nconst needle = query.trim().toLowerCase()\nconst visible = options.filter(item => item.label.toLowerCase().includes(needle))\n\nreturn (\n  <>\n    <Field type="search" aria-label="Найти склад" value={query} onChange={event => setQuery(event.target.value)} />\n    <ListBox multiple label="Склады" query={needle} options={visible} value={keys} onValueChange={setKeys} />\n  </>\n)',
      en: 'const [query, setQuery] = useState(\'\')\nconst needle = query.trim().toLowerCase()\nconst visible = options.filter(item => item.label.toLowerCase().includes(needle))\n\nreturn (\n  <>\n    <Field type="search" aria-label="Find a warehouse" value={query} onChange={event => setQuery(event.target.value)} />\n    <ListBox multiple label="Warehouses" query={needle} options={visible} value={keys} onValueChange={setKeys} />\n  </>\n)',
    },
  },
  virtualized: {
    title: { ru: 'Длинный список', en: 'Long lists' },
    description: {
      ru: 'Включите virtualized для больших наборов. Список отрисует видимую часть с запасом и сохранит активный пункт при прокрутке. Для перехода к последнему складу нажмите End.',
      en: 'Enable virtualized for large collections. The list renders the visible rows with a buffer and keeps the active option mounted. Press End to reach the last warehouse.',
    },
    example: {
      ru: '<ListBox virtualized multiple label="Склады" options={options} value={keys} onValueChange={setKeys} />',
      en: '<ListBox virtualized multiple label="Warehouses" options={options} value={keys} onValueChange={setKeys} />',
    },
  },
  limits: {
    title: { ru: 'Ограничения выбора', en: 'Selection limits' },
    description: {
      ru: 'Когда лимит исчерпан, стрелки, Home и End пропускают склады, которые нельзя добавить. Чтобы выбрать другой склад, сначала снимите одну из отметок. Недостающие отметки проверяются при выходе из списка и отправке формы. Уменьшение максимума сохраняет выбор до исправления.',
      en: 'At the limit, the arrow keys, Home and End skip warehouses you cannot add. Clear a selection before choosing another warehouse. Leaving the list or submitting the form checks the minimum. Lowering the maximum preserves the selection until corrected.',
    },
    example: {
      ru: '<Form onSubmit={apply}>\n  <ListBox multiple minSelected={2} maxSelected={2} lang="ru" label="Склады" options={options} value={keys} onValueChange={setKeys} />\n  <Button type="submit">Применить</Button>\n</Form>',
      en: '<Form onSubmit={apply}>\n  <ListBox multiple minSelected={2} maxSelected={2} lang="en" label="Warehouses" options={options} value={keys} onValueChange={setKeys} />\n  <Button type="submit">Apply</Button>\n</Form>',
    },
  },
  keyboard: {
    title: { ru: 'Клавиатура', en: 'Keyboard' },
    description: {
      ru: 'Tab переводит фокус на список. Стрелки вверх и вниз, Home и End перемещают фокус без изменения выбора и пропускают недоступные склады. Enter или пробел выбирает активный пункт.',
      en: 'Tab focuses the list. Up, Down, Home and End move focus without changing selection and skip unavailable warehouses. Enter or Space selects the active option.',
    },
    example: {
      ru: '<ListBox label="Склад" value={key} onValueChange={setKey}\n  options={options.map(item => ({ ...item, disabled: item.value === "kzn" }))}\n/>',
      en: '<ListBox label="Warehouse" value={key} onValueChange={setKey}\n  options={options.map(item => ({ ...item, disabled: item.value === "kzn" }))}\n/>',
    },
  },
  refresh: {
    title: { ru: 'Обновление', en: 'Refresh' },
    description: {
      ru: 'При обновлении данных оставьте список доступным для выбора. Передайте busy, чтобы сообщить об обновлении скринридеру.',
      en: 'Keep the current options selectable during a refresh. Set busy to announce the update to assistive technology.',
    },
    example: {
      ru: '<ListBox multiple busy={refreshing} label="Склады" options={options} value={keys} onValueChange={setKeys} />',
      en: '<ListBox multiple busy={refreshing} label="Warehouses" options={options} value={keys} onValueChange={setKeys} />',
    },
  },
  loading: {
    title: { ru: 'Первая загрузка', en: 'Initial loading' },
    description: {
      ru: 'До получения вариантов покажите строки загрузки. Укажите в `label`, что загружается. Оставьте объявление статуса за пределами области с `aria-busy`.',
      en: 'Show placeholder rows until the first results arrive. Describe what is loading in `label`. Keep the status outside the region marked `aria-busy`.',
    },
    example: {
      ru: '<ListBoxSkeleton label="Загружаем склады" />',
      en: '<ListBoxSkeleton label="Loading warehouses" />',
    },
  },
  empty: {
    title: { ru: 'Пустой результат', en: 'Empty results' },
    description: {
      ru: 'Если поиск не нашёл ни одного склада, оставьте поиск доступным и покажите сообщение на месте списка.',
      en: 'When no warehouses match, keep search available and show a message in place of the list.',
    },
    example: {
      ru: '<EmptyState size="compact" title="Склады не найдены" />',
      en: '<EmptyState size="compact" title="No warehouses found" />',
    },
  },
  error: {
    title: { ru: 'Ошибка загрузки', en: 'Loading error' },
    description: {
      ru: 'Если у пользователя нет доступа к складам, объясните причину без предложения повторить запрос.',
      en: 'If the user lacks permission, explain why the list is unavailable and omit the retry action.',
    },
    example: {
      ru: '<LoadErrorState size="compact" title="Не удалось загрузить склады" description="Нет доступа к списку складов" />',
      en: '<LoadErrorState size="compact" title="Could not load warehouses" description="Access denied" />',
    },
  },
  retry: {
    title: { ru: 'Загрузка и повтор', en: 'Loading and retry' },
    description: {
      ru: 'Скелеты появляются через 200 мс. До этого пустой результат или сообщение об ошибке остаётся на месте, а повтор уже недоступен. При обновлении того же запроса можно выбирать из загруженных вариантов.',
      en: 'Skeletons appear after 200 ms. Until then, the previous empty or error message stays in place and retry is unavailable. Existing options remain selectable while the same query refreshes.',
    },
    example: {
      ru: `<ListBox
  label="Склады"
  multiple
  options={warehouses}
  value={selected}
  onValueChange={setSelected}
  loadingState={request.state}
  loadErrorMessage={request.message}
  onRetry={reload}
/>`,
      en: `<ListBox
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
      ru: 'Сервер может искать по коду склада. Например, по MSK он вернёт «Москва». Пока `resultsQuery` отличается от запроса, прежние варианты недоступны. Через 200 мс их заменяют скелеты. Приложение принимает только последний ответ.',
      en: 'A server can match a warehouse code such as MSK to Moscow. While `resultsQuery` differs from the current input, previous options are disabled. After 200 ms, skeleton rows take their place. The app accepts only the latest response.',
    },
    example: {
      ru: `<ListBox
  label="Склады"
  multiple
  options={response.items}
  value={selected}
  onValueChange={setSelected}
  query={query}
  resultsQuery={response.query}
  loadingState={request.state}
/>`,
      en: `<ListBox
  label="Warehouses"
  multiple
  options={response.items}
  value={selected}
  onValueChange={setSelected}
  query={query}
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
      ru: `<ListBox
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
      en: `<ListBox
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
} satisfies DocsStates
export const api = {
  ListBoxSkeleton: {
    label: ['Доступная подпись загрузки.', 'Accessible loading label.'],
  },
  ListBox: {
    ...collectionFields,

    id: [
      'Идентификатор для связи с полем поиска.',
      'ID referenced by the search field.',
    ],
    busy: [
      'Список обновляется и остаётся доступным.',
      'Options are updating and remain selectable.',
      'false',
    ],
    label: ['Доступное имя списка.', 'Accessible list name.'],
    lang: [
      'Язык сообщений об ограничениях.',
      'Language of selection messages.',
      "'en'",
    ],
    'aria-describedby': [
      'Идентификаторы элементов с пояснениями.',
      'IDs of elements that describe the list.',
    ],
    'aria-invalid': ['Ошибка приложения.', 'Application validation error.'],
    options: ['Пункты в порядке отображения.', 'Options in display order.'],
    multiple: [
      'Разрешает несколько отметок.',
      'Allow multiple selections.',
      'false',
    ],
    value: [
      'Ключ или null. При multiple массив ключей.',
      'A key or null, or an array of keys in multiple mode.',
    ],
    getOptionContent: [
      'Дополнения start и end и описание под подписью.',
      'Leading and trailing content and a description below the label.',
    ],
    onValueChange: [
      'Получает следующий ключ или массив ключей.',
      'Receives the next key or array of keys.',
    ],
    query: [
      'Текст для подсветки в подписях.',
      'Text to highlight in option labels.',
    ],
    virtualized: [
      'Отрисовка видимой части длинного списка.',
      'Render a window of a long list.',
      'false',
    ],
    minSelected: [
      'Минимум для множественного выбора.',
      'Minimum in multiple mode.',
      '0',
    ],
    maxSelected: [
      'Максимум для множественного выбора.',
      'Maximum in multiple mode.',
    ],
    required: [
      'При multiple нужен хотя бы один пункт.',
      'Require at least one selection in multiple mode.',
      'false',
    ],
  },
  ListBoxOption: {
    value: [
      'Уникальный ключ. Строки, числа и логические значения различаются.',
      'Unique key. Strings, numbers and booleans are distinct.',
    ],
    label: ['Текст пункта.', 'Option text.'],
    disabled: [
      'Пропустить при выборе и навигации.',
      'Skip during selection and navigation.',
      'false',
    ],
    record: ['Исходная запись приложения.', 'Original application record.'],
  },
} satisfies ApiSections
