# Combobox

## Использование

Combobox позволяет найти вариант по тексту в поле и выбрать одно или несколько значений из списка.

```tsx
import { useState } from 'react'
import { Combobox } from '@quarelle/ui'

const options = [
  { value: 'msk', label: 'Москва' },
  { value: 'kzn', label: 'Казань' },
  { value: 'oms', label: 'Омск' },
]

function Warehouse() {
  const [value, setValue] = useState<string | null>('msk')

  return (
    <Combobox
      label="Склад"
      lang="ru"
      options={options}
      value={value}
      onValueChange={setValue}
    />
  )
}
```

## Варианты

При одиночном выборе поле показывает название выбранного пункта. В режиме `multiple` список остаётся открытым, а выбранные значения появляются в поле в виде тегов.

```tsx
import { useState } from 'react'
import { Combobox } from '@quarelle/ui'

const options = [
  { value: 'msk', label: 'Москва' },
  { value: 'kzn', label: 'Казань' },
  { value: 'oms', label: 'Омск' },
]

function Warehouse() {
  const [keys, setKeys] = useState<string[]>(['msk', 'kzn'])

  return (
    <Combobox
      multiple
      label="Склады"
      lang="ru"
      options={options}
      value={keys}
      onValueChange={setKeys}
    />
  )
}
```

## Композиция

### Длинные названия пунктов

Вынесите различие между похожими названиями в начало или в `end`. Чтобы прочитать сокращённое название до выбора, наведите на него указатель или перейдите к пункту стрелками. Escape скрывает подсказку. Следующее нажатие закрывает список.

```tsx
<Combobox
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
<Combobox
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

### Поиск и очистка

При фильтрации список плавно меняет высоту. Если он открылся над полем, при сокращении выдачи вниз смещается только верхний край. При уменьшенном движении размер меняется сразу.

Крестик сразу сбрасывает выбор. Если стереть текст вручную, выбор сбросится при выходе из поля. До выхода Escape вернёт прежнюю подпись. После очистки Enter ничего не выбирает, пока вы не наведёте указатель на пункт, не нажмёте стрелку или не начнёте новый поиск.

```tsx
<Combobox
  label="Склад"
  lang="ru"
  options={options}
  value={value}
  onValueChange={setValue}
/>
```

### Удаление тегов

При фокусе поле раскрывается до трёх строк, затем прокручивается. При изменении выбора теги плавно перестраиваются. После выхода из поля выбранные значения снова занимают одну строку.

Крестик в конце поля очищает поиск и сохраняет выбор. Крестик тега убирает один склад. В пустом поле нажмите Backspace, чтобы перейти к последнему доступному тегу, затем ещё раз, чтобы удалить его. Пока приложение сохраняет тег в выборе, фокус остаётся на нём. После удаления фокус переходит на соседнюю кнопку или возвращается в поиск, если кнопок больше нет. Удержание Enter не удаляет следующие теги.

```tsx
<Combobox
  multiple
  label="Склады"
  lang="ru"
  options={options}
  value={keys}
  onValueChange={setKeys}
/>
```

### Закреплённые значения

Омск уже выбран и недоступен. Казань можно добавить, но после выбора она останется в списке. В режиме `multiple` свойство `disabled` запрещает менять выбор пункта, а `removable: false` разрешает добавить его один раз. В обоих случаях изменить закреплённый набор может приложение.

```tsx
<Combobox
  multiple
  label="Склады"
  lang="ru"
  options={options.map(item => ({
    ...item,
    disabled: item.value === 'oms',
    removable: item.value !== 'kzn',
  }))}
  value={keys}
  onValueChange={setKeys}
/>
```

### Ограничения выбора

Выберите от двух до трёх складов. При достижении максимума можно снять отметку и выбрать другой склад. Закреплённые значения тоже входят в лимит. Поле проверяет минимум при выходе и отправке формы.

```tsx
<Combobox
  multiple
  label="Склады"
  lang="ru"
  minSelected={2}
  maxSelected={3}
  options={options}
  value={keys}
  onValueChange={setKeys}
/>
```

### Длинные названия выбранных значений

Наведите указатель на свёрнутое поле, чтобы прочитать скрытые названия. Если из нескольких названий не помещается ни одно, поле показывает общее количество. В одиночном режиме текст при редактировании прокручивается за кареткой. При множественном выборе нажмите ← в пустом поиске. Стрелки перемещают фокус между кнопками удаления и обрезанными закреплёнными тегами. При фокусе на подписи видно полное название. Backspace из поиска переходит только на кнопку удаления.

```tsx
<Combobox<string>
  multiple
  label="Склады"
  lang="ru"
  options={[
    { value: 'north', label: 'Северный распределительный центр' },
    {
      value: 'south',
      label: 'Южный распределительный центр',
      removable: false,
    },
  ]}
  value={warehouses}
  onValueChange={setWarehouses}
/>
```

### Длинная подпись и значение

Длинная подпись переносится над полем. В свёрнутом поле Bubble `+N` сразу после последнего видимого названия показывает число скрытых значений. Когда из нескольких названий не помещается ни одно, остаётся общее количество без плюса. Чтобы прочитать все названия без открытия поиска, наведите указатель на поле или удерживайте поле либо счётчик полсекунды. Короткое касание открывает поиск и показывает теги. После трёх строк появляется вертикальная прокрутка. Кнопка очистки запроса располагается у правого края поля.

```tsx
<Combobox
  multiple
  label="Склады для отгрузки выбранных товаров"
  lang="ru"
  options={warehouses}
  value={keys}
  onValueChange={setKeys}
/>
```

### Длинный список

В списке из 10 000 складов отрисовываются только строки рядом с видимой областью. Поиск работает по всему списку.

```tsx
<Combobox
  label="Склад"
  lang="ru"
  virtualized
  options={warehouses}
  value={value}
  onValueChange={setValue}
/>
```

## Состояния

### Загрузка и повтор

Скелеты появляются через 200 мс. До этого пустой результат или сообщение об ошибке остаётся на месте, а повтор уже недоступен. При обновлении того же запроса можно выбирать из загруженных вариантов.

```tsx
<Combobox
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
<Combobox
  label="Склады"
  multiple
  options={response.items}
  value={selected}
  onValueChange={setSelected}
  onQueryChange={search}
  selectedOptions={selectedWarehouses}
  resultsQuery={response.query}
  loadingState={request.state}
/>
```

### Дозагрузка

Когда до конца списка остаётся две строки, компонент вызывает `onLoadMore`. Если варианты не заполняют окно, запрос начинается сразу. Во время `loadingMore` в конце списка появляются три строки скелетов. Загруженные варианты можно выбирать. При `loadMoreError` под списком появится сообщение об ошибке. Передайте `onRetry`, чтобы предложить повтор. После последней страницы уберите `onLoadMore`.

```tsx
<Combobox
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

Во время сохранения спиннер появляется справа от значения. В режиме multiple можно продолжать поиск и очищать запрос. Можно перемещаться по списку, но повторно изменить выбор нельзя. При ошибке приложение восстанавливает прежнее значение и сообщает об ошибке.

```tsx
<Combobox
  label="Склады"
  multiple
  options={warehouses}
  value={selected}
  onValueChange={saveSelection}
  pending={saving}
/>
```

## Доступность

У поля есть видимая подпись. Стрелки вверх и вниз открывают список и перемещают активный пункт, пропуская недоступные значения. Фокус остаётся в поле. Enter выбирает пункт. Escape закрывает список. Внутри группы тегов Delete и Backspace удаляют тег только при фокусе на его кнопке. Escape возвращает фокус в поле. С последнего тега в поле можно вернуться стрелкой вправо.

## API

[Свойства Combobox и значения по умолчанию](https://quarelle.github.io/ru/api/ui/functions/combobox/#props)

`record` хранит исходную запись. `getOptionContent({ option, selected, disabled })` возвращает `{ start, description, end }` или `null`. Опишите пункт строкой в `description`. `getValueContent({ option })` возвращает `{ start }` или `null` и доступен только в одиночном режиме.

`ComboboxProps<K>` принимает `label`, `options`, `value` и `onValueChange`. Ключи строковые, числовые или логические. При одиночном выборе пустое значение — `null`. При `multiple` передайте массив ключей. Необязательные `virtualized` и `multiple` по умолчанию выключены. Язык сообщений задаёт `lang`. Если его пропустить, компонент использует язык из `UiLocaleProvider`, затем ближайший HTML-атрибут `lang` и в последнюю очередь английский.

В режиме `multiple` можно задать `minSelected`, `maxSelected` и `required`. Минимум по умолчанию равен нулю, максимум не ограничен. При `required` нужен хотя бы один пункт. Приложение должно позволять исправить набор, если меняет ограничения.

В `ComboboxOption<K>` обязательны уникальный `value` и строка `label`. `disabled` по умолчанию выключен. `removable` по умолчанию включён и действует при множественном выборе.

## Оформление и реализация

[Истории](../../../apps/storybook-ui/stories/UI.Combobox.stories.tsx) · [Реализация](../../../libs/ui/combobox/src/Combobox.tsx) · [Тесты](../../../apps/storybook-ui/stories/__tests__/visual/combobox.test.tsx) · [Lists and selection](../../handbook/lists-and-selection.md)

Поиск по переданным вариантам выполняется локально. Если ввод нужен только после открытия списка, подойдёт [Select](Select.md). Для отображения выбранных значений используется [TagGroup](Tag.md). Отдельной роли в гриде нет.
