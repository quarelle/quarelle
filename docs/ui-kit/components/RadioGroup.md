# RadioGroup

## Использование

Группа радиокнопок позволяет выбрать один вариант из нескольких.

```tsx
import { RadioGroup } from '@quarelle/ui'

export function ExportFormat() {
  return (
    <RadioGroup aria-label="Формат выгрузки" defaultValue="PDF">
      <RadioGroup.Item value="PDF" aria-label="Сохранить в PDF" />
      <RadioGroup.Item value="XLSX" aria-label="Сохранить в XLSX" />
      <RadioGroup.Item value="CSV" aria-label="Сохранить в CSV" />
    </RadioGroup>
  )
}
```

## Варианты

Видимые подписи помогают сравнить варианты. Радиокнопки без подписей подходят, когда каждый вариант уже назван в строке или заголовке таблицы.

```tsx
<RadioGroup aria-label="Формат выгрузки" defaultValue="PDF">
  <RadioGroup.Item value="PDF">Сохранить в PDF</RadioGroup.Item>
  <RadioGroup.Item value="XLSX">Сохранить в XLSX</RadioGroup.Item>
  <RadioGroup.Item value="CSV">Сохранить в CSV</RadioGroup.Item>
</RadioGroup>
```

## Композиция

### Подпись

Передайте название варианта в `children` радиокнопки. Кружок остаётся у первой строки. Нажатие на любую строку подписи или промежуток рядом с ней выбирает этот вариант.

```tsx
<RadioGroup aria-label="Формат выгрузки" defaultValue="PDF">
  <RadioGroup.Item value="PDF">PDF для печати</RadioGroup.Item>
  <RadioGroup.Item value="XLSX">
    XLSX с формулами и форматированием ячеек
  </RadioGroup.Item>
  <RadioGroup.Item value="CSV">CSV для импорта</RadioGroup.Item>
</RadioGroup>
```

## Поведение

### Управление выбором

Если от выбора зависит другая часть интерфейса, храните значение в приложении и передавайте его в `RadioGroup` через `value`. Для начального выбора достаточно `defaultValue`.

```tsx
import { useState } from 'react'
import { RadioGroup } from '@quarelle/ui'

export function ReportFile() {
  const [format, setFormat] = useState('PDF')
  return (
    <>
      <RadioGroup
        aria-label="Формат выгрузки"
        value={format}
        onValueChange={setFormat}
      >
        <RadioGroup.Item value="PDF">Сохранить в PDF</RadioGroup.Item>
        <RadioGroup.Item value="XLSX">Сохранить в XLSX</RadioGroup.Item>
        <RadioGroup.Item value="CSV">Сохранить в CSV</RadioGroup.Item>
      </RadioGroup>
      <output>Имя файла — report.{format.toLowerCase()}</output>
    </>
  )
}
```

### Проверка и сброс формы

Если выбор обязателен, укажите `required`. При отправке без выбора `Form` покажет одну ошибку и переведёт фокус на первый доступный вариант. `name` нужен для передачи значения в `FormData`. Сброс возвращает `defaultValue` или снимает выбор. В управляемой группе значение задаёт приложение.

```tsx
<Form onSubmit={saveFormat}>
  <RadioGroup required name="format" aria-label="Формат выгрузки">
    <RadioGroup.Item value="PDF">PDF</RadioGroup.Item>
    <RadioGroup.Item value="XLSX">XLSX</RadioGroup.Item>
    <RadioGroup.Item value="CSV">CSV</RadioGroup.Item>
  </RadioGroup>
  <Button type="submit">Сохранить</Button>
  <Button type="reset" variant="ghost">
    Сбросить
  </Button>
</Form>
```

Недоступный пункт не удовлетворяет обязательному выбору. В режиме `readOnly` требование сохраняется. Если группе не нужно участвовать в проверке и отправке, задайте `disabled` всей группе. Для управляемого сброса обновите `value` в обработчике `onReset`. Появление и исчезновение подписи сохраняют фокус и ссылку на пункт.

### Типизированные значения

Для чисел, логических значений, смешанных ключей и узких строковых типов используйте `Item` из функции. Обработчик получает исходные ключи. Если у группы есть `name` и возможны нестроковые ключи, задайте `getFormValue`. Каждый ключ должен давать уникальную и стабильную строку.

```tsx
<RadioGroup<number>
  aria-label="Формат выгрузки"
  name="format"
  defaultValue={1}
  getFormValue={id => 'format-' + id}
>
  {Item => (
    <>
      <Item value={1}>PDF</Item>
      <Item value={2}>XLSX</Item>
    </>
  )}
</RadioGroup>
```

Без `name` форма не получает значение и не вызывает `getFormValue`. Для смешанного набора, например числа `1` и строки `"1"`, используйте `key => typeof key + ':' + key`. Иначе сервер не сможет различить эти варианты.

## Состояния

### Недоступная группа

Задайте `disabled` у `RadioGroup`, когда недоступны все варианты. Клавиша Tab по-прежнему переводит фокус на выбранный вариант. Изменить выбор нельзя.

```tsx
<RadioGroup aria-label="Формат выгрузки" defaultValue="PDF" disabled>
  <RadioGroup.Item value="PDF">Сохранить в PDF</RadioGroup.Item>
  <RadioGroup.Item value="XLSX">Сохранить в XLSX</RadioGroup.Item>
  <RadioGroup.Item value="CSV">Сохранить в CSV</RadioGroup.Item>
</RadioGroup>
```

### Только чтение

Режим `readOnly` позволяет просмотреть варианты, сохранив текущее значение. Стрелки перемещают фокус, а отметка остаётся у выбранного варианта.

```tsx
<RadioGroup aria-label="Формат выгрузки" defaultValue="PDF" readOnly>
  <RadioGroup.Item value="PDF">Сохранить в PDF</RadioGroup.Item>
  <RadioGroup.Item value="XLSX">Сохранить в XLSX</RadioGroup.Item>
  <RadioGroup.Item value="CSV">Сохранить в CSV</RadioGroup.Item>
</RadioGroup>
```

## Доступность

Дайте группе доступное имя. При входе по Tab фокус получает выбранный доступный вариант. Если пункт в фокусе исчезает, фокус переходит к выбранному или ближайшему доступному варианту. Стрелки меняют выбор.

### Недоступный вариант

Если недоступен один вариант, задайте `disabled` только у соответствующей радиокнопки. При перемещении стрелками фокус пропустит её. Остальные варианты останутся доступны.

```tsx
<RadioGroup aria-label="Формат выгрузки" defaultValue="PDF">
  <RadioGroup.Item value="PDF">Сохранить в PDF</RadioGroup.Item>
  <RadioGroup.Item value="XLSX" disabled>
    Сохранить в XLSX
  </RadioGroup.Item>
  <RadioGroup.Item value="CSV">Сохранить в CSV</RadioGroup.Item>
</RadioGroup>
```

## Контракт и оформление

Чтобы отклонить выбор, вызовите `details.cancel()` в `onValueChange(value, details)` до выхода из обработчика. В форме останется прежнее значение. Если выбором управляет приложение, при отмене не обновляйте `value`.

Размер видимой подписи задаёт `--qrl-comp-choice-label-font-size`. По умолчанию это 13 px при корневых 16 px. Размер текста в ячейках таблицы на подпись не влияет. См. [миграцию темы](../reference/typography.md#миграция-темы).

- Группе задайте имя через `aria-label` или `aria-labelledby`. У каждого пункта должно быть уникальное `value` и доступное имя. Подпись принимает только строку. Если родитель уже создаёт HTML label, оставьте RadioGroup.Item без дочернего текста.
- Без начального значения группа начинает с пустого выбора. Для управляемого выбора передайте `value` и обновляйте его в `onValueChange`. Не смешивайте `defaultValue` и `value`. Частая ошибка — задать фиксированное `value` и ожидать, что группа сохранит новое значение сама.
- По умолчанию ограничения выключены. Для отправки значения в форме укажите `name`. Обязательность выбора задаёт `required`. Для выхода из группы используйте Tab. Пробел выбирает вариант в фокусе.
- В обеих темах размер и форму кружка задают `--qrl-comp-radio-size` и `--qrl-comp-radio-radius`. Диаметр точки равен половине размера кружка. Промежутки задают `--qrl-comp-radio-label-gap` и `--qrl-comp-radio-group-gap`. Фокус отмечается контуром `--qrl-comp-focus-ring`.

## Реализация и проверки

[RadioGroup и RadioGroup.Item](../../../libs/ui/radio/src/Radio.tsx) используют общее состояние и клавиатурную навигацию Base UI. Фильтры дат и булевых значений сохраняют свои строки PopupItem. Тематические переменные подключаются на группе.

**Миграция по [Lists and selection](../../handbook/lists-and-selection.md).** Обычный строковый JSX сохранён. Если раньше вы использовали `RadioGroup<number>` или `RadioGroup<'pdf' | 'csv'>`, оберните пункты в функцию `Item => …` и замените `RadioGroup.Item` на `Item`. Вместо объекта передавайте его идентификатор. Для числовой группы с именем добавьте `getFormValue={String}`. Для строкового объединения он необязателен. `RadioGroupItemProps<K>` принимает тот же тип ключа, что и группа.

По [Lists and selection](../../handbook/lists-and-selection.md) удалите Radio из импорта /ui, замените Radio на RadioGroup.Item в JSX и RadioProps на RadioGroupItemProps в типах.

[Истории](../../../apps/storybook-ui/stories/UI.RadioGroup.stories.tsx) · [Проверки](../../../apps/storybook-ui/stories/__tests__/visual/radio.test.tsx) · [Buttons and feedback](../../handbook/buttons-and-feedback.md) · [Lists and selection](../../handbook/lists-and-selection.md)

## API

[Свойства RadioGroup и значения по умолчанию](https://quarelle.github.io/ru/api/ui/variables/radiogroup/#props)
