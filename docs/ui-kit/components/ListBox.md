# ListBox

## Использование

ListBox позволяет выбрать один или несколько пунктов из списка, который остаётся на экране после выбора.

```tsx
import { useState } from 'react'
import { ListBox } from '@quarelle/ui'

const options = [
  { value: 'msk', label: 'Москва' },
  { value: 'kzn', label: 'Казань' },
  { value: 'oms', label: 'Омск' },
]

function Warehouse() {
  const [value, setValue] = useState('msk')
  return (
    <ListBox
      label="Склад"
      options={options}
      value={value}
      onValueChange={setValue}
    />
  )
}
```

## Варианты

Для одного склада передайте ключ или null. Для нескольких включите multiple и передайте массив ключей. Подпись над списком должна объяснять, сколько пунктов можно выбрать. Чтобы прочитать сокращённое название без выбора, наведите на него указатель или удерживайте полсекунды.

```tsx
<ListBox label="Склад" options={options} value={key} onValueChange={setKey} />
<ListBox multiple label="Склады" options={options} value={keys} onValueChange={setKeys} />
```

## Композиция

### Длинные названия пунктов

Вынесите различие между похожими названиями в начало или в `end`. Чтобы прочитать сокращённое название до выбора, наведите на него указатель или перейдите к пункту стрелками. Escape скрывает подсказку.

```tsx
<ListBox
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
<ListBox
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
/>
```

## Поведение

### Поиск

Фильтруйте options в приложении и храните выбранные ключи отдельно от результатов. query подсвечивает совпадения. Очистите поиск, чтобы снова увидеть скрытые отметки.

```tsx
const [query, setQuery] = useState('')
const needle = query.trim().toLowerCase()
const visible = options.filter(item =>
  item.label.toLowerCase().includes(needle),
)

return (
  <>
    <Field
      type="search"
      aria-label="Найти склад"
      value={query}
      onChange={event => setQuery(event.target.value)}
    />
    <ListBox
      multiple
      label="Склады"
      query={needle}
      options={visible}
      value={keys}
      onValueChange={setKeys}
    />
  </>
)
```

### Длинный список

Включите virtualized для больших наборов. Список отрисует видимую часть с запасом и сохранит активный пункт при прокрутке. Для перехода к последнему складу нажмите End.

При увеличении шрифта пункты автоматически становятся выше. В окне той же высоты будет видно меньше вариантов. Задавать высоту пункта вручную не нужно.

```tsx
<ListBox
  virtualized
  multiple
  label="Склады"
  options={options}
  value={keys}
  onValueChange={setKeys}
/>
```

### Ограничения выбора

Когда лимит исчерпан, стрелки, Home и End пропускают склады, которые нельзя добавить. Чтобы выбрать другой склад, сначала снимите одну из отметок. Недостающие отметки проверяются при выходе из списка и отправке формы. Уменьшение максимума сохраняет выбор до исправления.

```tsx
<Form onSubmit={apply}>
  <ListBox
    multiple
    minSelected={2}
    maxSelected={2}
    lang="ru"
    label="Склады"
    options={options}
    value={keys}
    onValueChange={setKeys}
  />
  <Button type="submit">Применить</Button>
</Form>
```

## Доступность

### Клавиатура

Tab переводит фокус на список. Стрелки вверх и вниз, Home и End перемещают фокус без изменения выбора и пропускают недоступные склады. Enter или пробел выбирает активный пункт.

```tsx
<ListBox
  label="Склад"
  value={key}
  onValueChange={setKey}
  options={options.map(item => ({ ...item, disabled: item.value === 'kzn' }))}
/>
```

## Состояния

### Обновление

При обновлении данных оставьте список доступным для выбора. Передайте busy, чтобы сообщить об обновлении скринридеру.

```tsx
<ListBox
  multiple
  busy={refreshing}
  label="Склады"
  options={options}
  value={keys}
  onValueChange={setKeys}
/>
```

### Первая загрузка

До получения вариантов покажите строки загрузки. Укажите в `label`, что загружается. Оставьте объявление статуса за пределами области с `aria-busy`.

```tsx
<ListBoxSkeleton label="Загружаем склады" />
```

### Пустой результат

Если поиск не нашёл ни одного склада, оставьте поиск доступным и покажите сообщение на месте списка.

```tsx
<EmptyState size="compact" title="Склады не найдены" />
```

### Ошибка загрузки

Если у пользователя нет доступа к складам, объясните причину без предложения повторить запрос.

```tsx
<LoadErrorState
  size="compact"
  title="Не удалось загрузить склады"
  description="Нет доступа к списку складов"
/>
```

### Загрузка и повтор

Скелеты появляются через 200 мс. До этого пустой результат или сообщение об ошибке остаётся на месте, а повтор уже недоступен. При обновлении того же запроса можно выбирать из загруженных вариантов.

```tsx
<ListBox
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

Сервер может искать по коду склада. Например, по MSK он вернёт «Москва». Пока `resultsQuery` отличается от запроса, прежние варианты недоступны. Через 200 мс их заменяют скелеты. Приложение принимает только последний ответ.

```tsx
<ListBox
  label="Склады"
  multiple
  options={response.items}
  value={selected}
  onValueChange={setSelected}
  query={query}
  resultsQuery={response.query}
  loadingState={request.state}
/>
```

### Дозагрузка

Когда до конца списка остаётся две строки, компонент вызывает `onLoadMore`. Если варианты не заполняют окно, запрос начинается сразу. Во время `loadingMore` в конце списка появляются три строки скелетов. Загруженные варианты можно выбирать. При `loadMoreError` под списком появится сообщение об ошибке. Передайте `onRetry`, чтобы предложить повтор. После последней страницы уберите `onLoadMore`.

```tsx
<ListBox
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

## API

`record` хранит исходную запись. `getOptionContent({ option, selected, disabled })` возвращает `{ start, description, end }` или `null`. Опишите пункт строкой в `description`.

- `id` — идентификатор списка для aria-controls поля поиска.
- `busy` — обновление без блокировки выбора.
- `ListBoxSkeletonProps.label` — доступная подпись загрузки.

- `label` — Доступное имя списка.
- `lang` — Язык сообщений об ограничениях.
- `aria-describedby` — Идентификаторы элементов с пояснениями.
- `aria-invalid` — Ошибка приложения.
- `options` — Пункты в порядке отображения.
- `multiple` — Разрешает несколько отметок.
- `value` — Ключ или null. При multiple массив ключей.
- `onValueChange` — Получает следующий ключ или массив ключей.
- `query` — Текст для подсветки в подписях.
- `virtualized` — Отрисовка видимой части длинного списка.
- `minSelected` — Минимум для множественного выбора.
- `maxSelected` — Максимум для множественного выбора.
- `required` — При multiple нужен хотя бы один пункт.

## ListBoxOption

- `value` — Уникальный ключ. Строки, числа и логические значения различаются.
- `label` — Текст пункта.
- `disabled` — Пропустить при выборе и навигации.
- `record` — исходная запись, доступная в функции оформления.

## Переход с Checklist

По [ADR 0295](../../decisions/0295-list-box-grid.md) прежние экспорты удалены. Замените Checklist на ListBox с multiple и virtualized, ChecklistOption и ChecklistProps на ListBoxOption и ListBoxProps. Вместо isSelected и onToggle передайте весь массив ключей в value и принимайте новый массив в onValueChange. Для тестов используйте роль listbox и имя списка вместо testId. У строк проверяйте option и aria-selected.

ChecklistSkeleton и ChecklistSkeletonProps заменяются на ListBoxSkeleton и ListBoxSkeletonProps. В фильтре и редакторе грида components.Checkbox больше не меняет отметки списка. Остальные флажки сохраняют подмену.

## Реализация и проверки

[Компонент](../../../libs/ui/list-box/src/ListBox.tsx) · [Истории](../../../apps/storybook-ui/stories/UI.ListBox.stories.tsx) · [Тесты](../../../apps/storybook-ui/stories/__tests__/visual/listBox.test.tsx) · [ADR 0294](../../decisions/0294-public-list-box.md)
