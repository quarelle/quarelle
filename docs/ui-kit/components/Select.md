# Select

## Использование

Select позволяет выбрать одно или несколько значений из выпадающего списка.

```tsx
import { useState } from 'react'
import { Select } from '@quarelle/ui'

const options = [
  { value: 'msk', label: 'Москва' },
  { value: 'kzn', label: 'Казань' },
  { value: 'oms', label: 'Омск' },
]

function Warehouse() {
  const [value, setValue] = useState<string | null>('msk')

  return (
    <Select
      label="Склад"
      lang="ru"
      options={options}
      value={value}
      onValueChange={setValue}
    />
  )
}
```

Если все варианты должны оставаться на экране, используйте [ListBox](ListBox.md). Для короткой группы независимых переключателей подходит [CheckboxGroup](CheckboxGroup.md).

## Варианты

При одиночном выборе список закрывается после нажатия на пункт. При множественном он остаётся открытым, чтобы можно было отметить ещё несколько пунктов. Поиск доступен в обоих режимах.

```tsx
<>
  <Select
    label="Склад"
    lang="ru"
    options={options}
    value={value}
    onValueChange={setValue}
  />
  <Select
    multiple
    label="Склады"
    lang="ru"
    options={options}
    value={keys}
    onValueChange={setKeys}
  />
</>
```

## Композиция

### Длинные названия пунктов

Вынесите различие между похожими названиями в начало или в `end`. Чтобы прочитать сокращённое название до выбора, наведите на него указатель или перейдите к пункту стрелками. Escape скрывает подсказку. Следующее нажатие закрывает список.

```tsx
<Select
  label="Склад"
  value={warehouse}
  onValueChange={setWarehouse}
  options={[
    {
      value: 'N',
      label: 'Московский распределительный центр — Север',
      record: 'Север',
    },
    {
      value: 'S',
      label: 'Московский распределительный центр — Юг',
      record: 'Юг',
    },
  ]}
  getOptionContent={({ option }) => ({ end: option.record })}
/>
```

### Оформление пункта

Добавьте адрес под названием склада, а код оставьте справа. Передайте исходную запись в `record`. Подпись остаётся строкой для поиска и подсказки. В `start` и `end` размещайте только неинтерактивное содержимое.

```tsx
<Select
  label="Склад"
  options={warehouses.map(record => ({
    value: record.id,
    label: record.city,
    record,
  }))}
  value={value}
  onValueChange={setValue}
  getOptionContent={({ option }) => ({
    description: option.record.address,
    end: option.record.code,
  })}
  getValueContent={({ option }) => ({ start: option.record.code })}
/>
```

Поле показывает код перед названием только при одиночном выборе. Если выбранного варианта нет в текущей выдаче, передайте его вместе с записью в `selectedOptions`.

## Поведение

### Поиск

Пока вы вводите запрос, панель сохраняет высоту даже при пустой выдаче. Строка поиска остаётся на месте и при раскрытии списка над полем.

Поиск в открытом списке оставляет пункты, в названии которых есть введённый текст. Выбранные склады сохраняются, даже если совпадений нет. При закрытии списка запрос сбрасывается.

```tsx
<Select
  multiple
  searchable
  label="Склады"
  lang="ru"
  options={options}
  value={keys}
  onValueChange={setKeys}
/>
```

### Ограничения выбора

Чтобы заменить один из двух складов, снимите с него отметку и выберите другой. При достижении максимума добавить пункт нельзя. Поле проверяет минимум при выходе из него и при отправке формы.

```tsx
<Select
  multiple
  searchable
  minSelected={2}
  maxSelected={2}
  label="Выберите два склада"
  lang="ru"
  options={options}
  value={keys}
  onValueChange={setKeys}
/>
```

### Длинные названия выбранных значений

Если выбрано одно значение, длинное название сокращается с многоточием. Если значений несколько, поле показывает целые названия в порядке выбора. Счётчик `+N` указывает, сколько ещё скрыто. Если не помещается ни одно название, видно общее количество без плюса. Наведите указатель на поле или перейдите к нему клавишей Tab, чтобы прочитать и скопировать весь выбор.

```tsx
<Select<string>
  multiple
  label="Склады"
  lang="ru"
  options={[
    { value: 'north', label: 'Северный распределительный центр' },
    { value: 'south', label: 'Южный распределительный центр' },
  ]}
  value={selected}
  onValueChange={setSelected}
/>
```

### Изменение ширины поля

Длинная подпись переносится над полем. При изменении ширины поле пересчитывает число видимых названий. Счётчик остаётся рядом с последним видимым названием, а стрелка раскрытия — у правого края. Чтобы прочитать скрытые названия, можно также удерживать поле или счётчик полсекунды.

```tsx
<div style={{ maxWidth: 210 }}>
  <Select
    multiple
    label="Склады для отгрузки выбранных товаров"
    lang="ru"
    options={options}
    value={keys}
    onValueChange={setKeys}
  />
</div>
```

### Длинный список

Для тысяч вариантов включите virtualized. При прокрутке список отрисовывает видимые строки с запасом и сохраняет активный пункт. Клавиша End переводит фокус на последний доступный склад.

```tsx
<Select
  multiple
  virtualized
  searchable
  label="Склады"
  lang="ru"
  options={options}
  value={keys}
  onValueChange={setKeys}
/>
```

## Состояния

### Загрузка и повтор

Скелеты появляются через 200 мс. До этого пустой результат или сообщение об ошибке остаётся на месте, а повтор уже недоступен. При обновлении того же запроса можно выбирать из загруженных вариантов.

```tsx
<Select
  label="Склады"
  multiple
  options={warehouses}
  value={selected}
  onValueChange={setSelected}
  loadingState={request.state}
  loadErrorMessage={request.message}
  onRetry={reload}
/>
```

### Серверный поиск

Сервер может искать по коду склада. Например, по MSK он вернёт «Москва». Пока `resultsQuery` отличается от запроса, прежние варианты недоступны. Через 200 мс их заменяют скелеты. Приложение принимает только последний ответ. Передайте выбранные склады в `selectedOptions`, чтобы сохранить подписи вне выдачи.

```tsx
<Select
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
/>
```

### Дозагрузка

Когда до конца списка остаётся две строки, компонент вызывает `onLoadMore`. Если варианты не заполняют окно, запрос начинается сразу. Во время `loadingMore` в конце списка появляются три строки скелетов. Загруженные варианты можно выбирать. При `loadMoreError` под списком появится сообщение об ошибке. Передайте `onRetry`, чтобы предложить повтор. После последней страницы уберите `onLoadMore`.

```tsx
<Select
  label="Склады"
  multiple
  options={warehouses}
  value={selected}
  onValueChange={setSelected}
  virtualized
  loadingState={page.state}
  onLoadMore={page.hasNext ? loadNextPage : undefined}
  onRetry={loadNextPage}
/>
```

### Сохранение выбора

Во время сохранения спиннер заменяет стрелку. При наведении или фокусе с клавиатуры стрелка возвращается. Выбранное значение остаётся видимым. Можно перемещаться по списку, но повторно изменить выбор нельзя. При ошибке приложение восстанавливает прежнее значение и сообщает об ошибке.

```tsx
<Select
  label="Склады"
  multiple
  options={warehouses}
  value={selected}
  onValueChange={saveSelection}
  pending={saving}
/>
```

## Доступность

### Клавиатура

Откройте список клавишей Enter. Из поиска перейдите к пунктам стрелкой вниз. Стрелки вверх и вниз пропускают недоступные пункты. Enter и пробел меняют выбор сразу. Escape закрывает список и возвращает фокус на поле, сохраняя выбор.

```tsx
<Select
  label="Склад"
  lang="ru"
  options={options.map(item => ({ ...item, disabled: item.value === 'kzn' }))}
  value={value}
  onValueChange={setValue}
/>
```

## API

`record` хранит исходную запись. `getOptionContent({ option, selected, disabled })` возвращает `{ start, description, end }` или `null`. Опишите пункт строкой в `description`. `getValueContent({ option })` возвращает `{ start }` или `null` и доступен только в одиночном режиме.

Приложение хранит значение и обрабатывает onValueChange. Для нескольких складов задайте состояние через `useState<string[]>([])`. Передавайте полный набор options. Если выбрано несколько пунктов, порядок ключей в value определяет порядок подписей. Не откладывайте обновление value до закрытия списка. Для подтверждения всей формы храните отдельный черновик в приложении. Поле проверяет ограничения формы, а данные для отправки берите из состояния.

Границы задаются целыми числами. Минимум от нуля, максимум от единицы и не меньше минимума. При уменьшении максимума выбранные пункты остаются до исправления. Для одиночного выбора ограничения массива недоступны.

### Select

- `label` — Видимая подпись и доступное имя поля.
- `options` — Варианты в порядке отображения.
- `value` — Ключ или null для пустого поля. При multiple массив ключей.
- `onValueChange` — Получает новый ключ или массив ключей сразу при изменении выбора.
- `multiple` — Разрешает выбор нескольких пунктов. По умолчанию `false`.
- `searchable` — Поиск по подписям внутри списка. По умолчанию `false`.
- `virtualized` — Отрисовка видимой части списка с запасом. По умолчанию `false`.
- `minSelected` — Минимальное число выбранных пунктов при multiple. По умолчанию `0`.
- `maxSelected` — Максимальное число выбранных пунктов при multiple.
- `required` — При multiple требуется хотя бы один пункт. По умолчанию `false`.
- `lang` — Язык поиска, подсказок и сообщений об ограничениях. По умолчанию `'en'`.

### SelectOption

- `value` — Уникальный ключ. Строки, числа и логические значения различаются.
- `label` — Название для списка, поиска и закрытого поля.
- `disabled` — Запрещает выбор пункта. По умолчанию `false`.

## Оформление и реализация

Поле использует токены текущей темы `--qrl-comp-select-trigger-height` и `--qrl-comp-field-font-size`. Внутри поповера расстояния между поиском, списком и сообщением задаёт fieldStack. Для изменения ширины ограничьте контейнер поля.

SelectTrigger отвечает за кнопку, Base UI Popover за открытие и портал с ThemePortal, ListBoxView за перемещение между пунктами и виртуализацию. Ограничения проверяет общая модель выбора.

[Компонент](../../../libs/ui/select/src/Select.tsx) · [Истории](../../../apps/storybook-ui/stories/UI.Select.stories.tsx) · [Тесты](../../../apps/storybook-ui/stories/__tests__/visual/select.test.tsx) · [ADR 0297](../../decisions/0297-public-select.md)
