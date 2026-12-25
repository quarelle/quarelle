# CheckboxGroup

## Использование

CheckboxGroup объединяет флажки, когда пользователь может выбрать несколько вариантов или снять все отметки.

```tsx
import { CheckboxGroup } from '@quarelle/ui'

;<CheckboxGroup
  aria-label="Каналы уведомлений"
  lang="ru"
  defaultValue={['email']}
>
  <CheckboxGroup.Item value="email">По почте</CheckboxGroup.Item>
  <CheckboxGroup.Item value="app">В приложении</CheckboxGroup.Item>
  <CheckboxGroup.Item value="sms">По СМС</CheckboxGroup.Item>
</CheckboxGroup>
```

Для одного ответа используйте [RadioGroup](RadioGroup.md). У каждого флажка своя остановка Tab. Пробел переключает вариант. Укажите доступное имя группы через `aria-label`. Видимую подпись пункта задайте текстом внутри `CheckboxGroup.Item`.

## Композиция

### Расположение флажков

Переносите пункты целиком. Если название шире ряда, оно переносится внутри пункта, а флажок остаётся у первой строки. Сохраняйте порядок обхода по Tab таким же, как на экране.

```tsx
<CheckboxGroup
  aria-label="Каналы уведомлений"
  lang="ru"
  defaultValue={['email']}
>
  <div style={{ display: 'flex', flexWrap: 'wrap', maxWidth: 192, gap: 16 }}>
    <CheckboxGroup.Item value="email">По почте</CheckboxGroup.Item>
    <CheckboxGroup.Item value="app">
      В центре уведомлений приложения
    </CheckboxGroup.Item>
    <CheckboxGroup.Item value="sms">По СМС</CheckboxGroup.Item>
  </div>
</CheckboxGroup>
```

## Поведение

### Управление выбором

Передайте массив в `value`, если выбор меняется и за пределами группы. Например, одна кнопка может снять все отметки.

```tsx
const [channels, setChannels] = useState(['email'])

return (
  <CheckboxGroup
    aria-label="Каналы уведомлений"
    lang="ru"
    value={channels}
    onValueChange={setChannels}
  >
    <CheckboxGroup.Item value="email">По почте</CheckboxGroup.Item>
    <CheckboxGroup.Item value="app">В приложении</CheckboxGroup.Item>
    <CheckboxGroup.Item value="sms">По СМС</CheckboxGroup.Item>
  </CheckboxGroup>
)
```

### Максимальное количество

При достижении `maxSelected` можно снять отметку, чтобы освободить место для другого варианта. Недоступные изначально пункты останутся недоступными.

```tsx
<CheckboxGroup aria-label="Каналы уведомлений" lang="ru" maxSelected={2}>
  <CheckboxGroup.Item value="email">По почте</CheckboxGroup.Item>
  <CheckboxGroup.Item value="app">В приложении</CheckboxGroup.Item>
  <CheckboxGroup.Item value="sms">По СМС</CheckboxGroup.Item>
</CheckboxGroup>
```

### Точное количество

Задайте одинаковые границы, если нужно выбрать ровно два канала. Во время замены можно временно оставить один. Группа проверяет минимум при выходе и отправке формы.

```tsx
<CheckboxGroup
  aria-label="Каналы уведомлений"
  lang="ru"
  minSelected={2}
  maxSelected={2}
  defaultValue={['email', 'app']}
>
  <CheckboxGroup.Item value="email">По почте</CheckboxGroup.Item>
  <CheckboxGroup.Item value="app">В приложении</CheckboxGroup.Item>
  <CheckboxGroup.Item value="sms">По СМС</CheckboxGroup.Item>
</CheckboxGroup>
```

### Изменение максимума

Если новый максимум ниже текущего количества, отметки сохраняются. Снимите лишние, чтобы отправить форму.

```tsx
const maximum = reduced ? 1 : 3

return (
  <CheckboxGroup
    aria-label="Каналы уведомлений"
    lang="ru"
    maxSelected={maximum}
    defaultValue={['email', 'app']}
  >
    <CheckboxGroup.Item value="email">По почте</CheckboxGroup.Item>
    <CheckboxGroup.Item value="app">В приложении</CheckboxGroup.Item>
    <CheckboxGroup.Item value="sms">По СМС</CheckboxGroup.Item>
  </CheckboxGroup>
)
```

### Отправка и сброс формы

Каждый выбранный ключ отправляется под общим `name`. Прочитайте их через `FormData.getAll`. Для чисел и логических значений задайте `getFormValue` с уникальным строковым результатом. После `form.reset()` в `FormData` сразу доступны ключи из `defaultValue`. При переданном `value` выбор после сброса определяет приложение.

```tsx
<Form>
  <CheckboxGroup
    aria-label="Каналы уведомлений"
    lang="ru"
    name="channel"
    defaultValue={['email']}
  >
    <CheckboxGroup.Item value="email">По почте</CheckboxGroup.Item>
    <CheckboxGroup.Item value="app">В приложении</CheckboxGroup.Item>
    <CheckboxGroup.Item value="sms">По СМС</CheckboxGroup.Item>
  </CheckboxGroup>
  <Button type="submit">Применить</Button>
  <Button type="reset">Сбросить</Button>
</Form>
```

### Типизированные значения

Для чисел, логических значений, смешанных ключей и узких строковых типов используйте `Item` из функции. Обработчик получает исходные ключи. Если у группы есть `name` и возможны нестроковые ключи, задайте `getFormValue`. Каждый ключ должен давать уникальную и стабильную строку.

```tsx
<CheckboxGroup<number>
  aria-label="Каналы уведомлений"
  name="channel"
  defaultValue={[1]}
  getFormValue={id => 'channel-' + id}
>
  {Item => (
    <>
      <Item value={1}>По почте</Item>
      <Item value={2}>По СМС</Item>
    </>
  )}
</CheckboxGroup>
```

Без `name` группа не вызывает `getFormValue`. [Общие правила для обеих групп](../reference/composition.md#ключи-групп-выбора).

## Состояния

### Обязательный выбор

`required` требует хотя бы один вариант. При пустом выборе форма возвращает фокус к первому доступному флажку. После исправления ошибка исчезает.

```tsx
<Form>
  <CheckboxGroup
    aria-label="Каналы уведомлений"
    lang="ru"
    required
    name="channel"
  >
    <CheckboxGroup.Item value="email">По почте</CheckboxGroup.Item>
    <CheckboxGroup.Item value="app">В приложении</CheckboxGroup.Item>
    <CheckboxGroup.Item value="sms">По СМС</CheckboxGroup.Item>
  </CheckboxGroup>
  <Button type="submit">Применить</Button>
</Form>
```

### Недоступные варианты

Задайте `disabled` у пункта, чтобы пропустить его при обходе. У всей группы `disabled` также исключает её значения из отправки формы.

```tsx
<CheckboxGroup
  aria-label="Каналы уведомлений"
  lang="ru"
  defaultValue={['email']}
>
  <CheckboxGroup.Item value="email">По почте</CheckboxGroup.Item>
  <CheckboxGroup.Item value="app">В приложении</CheckboxGroup.Item>
  <CheckboxGroup.Item value="sms" disabled>
    По СМС
  </CheckboxGroup.Item>
</CheckboxGroup>
```

### Только чтение

`readOnly` показывает сохранённые значения без остановок Tab. Доступное имя каждого пункта включает его состояние. Выбранные значения остаются в данных формы.

```tsx
<CheckboxGroup
  aria-label="Каналы уведомлений"
  lang="ru"
  readOnly
  defaultValue={['email']}
>
  <CheckboxGroup.Item value="email">По почте</CheckboxGroup.Item>
  <CheckboxGroup.Item value="app">В приложении</CheckboxGroup.Item>
  <CheckboxGroup.Item value="sms">По СМС</CheckboxGroup.Item>
</CheckboxGroup>
```

## API

[Свойства CheckboxGroup и значения по умолчанию](https://quarelle.github.io/ru/api/ui/variables/checkboxgroup/#props)

Размер видимой подписи задаёт `--qrl-comp-choice-label-font-size`. По умолчанию это 13 px при корневых 16 px. Размер текста в ячейках таблицы на подпись не влияет. См. [миграцию темы](../reference/typography.md#миграция-темы).

[Истории и примеры](../../../apps/storybook-ui/stories/UI.CheckboxGroup.stories.tsx) · [Справочник свойств](../../../apps/storybook-ui/stories/UI.CheckboxGroup.docs.tsx) · [Контракт](../../decisions/0292-public-checkbox-group.md)

Ключи уникальны внутри группы. `CheckboxGroup.Item` принимает строки. Для чисел, логических значений, смешанных ключей и узких типов вроде `'email' | 'sms'` передайте функцию и используйте её `Item`. Это [изменение API](../../decisions/0366-checkbox-group-keys-and-reset.md) позволяет TypeScript проверять ключи до вызова обработчика. При отправке формы не допускайте совпадений сериализованных значений.

```tsx
<CheckboxGroup<number | string>
  name="channel"
  aria-label="Каналы уведомлений"
  lang="ru"
  getFormValue={key => typeof key + '-' + key}
>
  {Item => (
    <>
      <Item value={1}>По почте</Item>
      <Item value="1">По СМС</Item>
    </>
  )}
</CheckboxGroup>
```
