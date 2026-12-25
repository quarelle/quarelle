# Checkbox

## Использование

Флажок позволяет выбрать один или несколько независимых пунктов.

```tsx
import { useState } from 'react'
import { Checkbox } from '@quarelle/ui'

export function ReportChoice() {
  const [selected, setSelected] = useState(false)
  return (
    <Checkbox
      checked={selected}
      onCheckedChange={setSelected}
      label="Добавить график"
    />
  )
}
```

## Варианты

Пустой флажок означает, что пункт не выбран. Галочка подтверждает выбор. Черта в общем флажке показывает, что выбрана часть группы.

```tsx
<>
  <Checkbox
    label="Добавить график"
    checked={selected}
    onCheckedChange={setSelected}
  />
  <Checkbox checked={includeChart} onCheckedChange={setIncludeChart}>
    Добавить график
  </Checkbox>
</>
```

## Композиция

### Подпись

Передайте подпись через `children`. Флажок выровнен по первой строке. Нажатие на любую строку или промежуток рядом с флажком меняет выбор. Размещайте ссылки и кнопки отдельно.

```tsx
<Checkbox checked={selected} onCheckedChange={setSelected}>
  Добавить в отчёт график за текущий месяц
</Checkbox>
```

## Поведение

### Частичный выбор

Если выбрана часть группы, задайте общему флажку `indeterminate`. По нажатию на него можно выбрать все пункты, а по повторному нажатию снять выбор.

```tsx
const [chart, setChart] = useState(true)
const [table, setTable] = useState(false)

return (
  <>
    <Checkbox
      checked={chart && table}
      indeterminate={chart !== table}
      onCheckedChange={next => {
        setChart(next)
        setTable(next)
      }}
    >
      Добавить всё
    </Checkbox>
    <Checkbox checked={chart} onCheckedChange={setChart}>
      Добавить график
    </Checkbox>
    <Checkbox checked={table} onCheckedChange={setTable}>
      Добавить таблицу
    </Checkbox>
  </>
)
```

## Состояния

### Только чтение

В режиме `readOnly` флажок служит статическим индикатором. `ref` указывает на этот индикатор. Клавиша Tab пропускает его. В доступном имени укажите и название пункта, и результат выбора.

```tsx
<>
  <Checkbox readOnly checked>
    График добавлен
  </Checkbox>
  <Checkbox readOnly checked={false}>
    Таблица не добавлена
  </Checkbox>
</>
```

### Недоступный выбор

Если пункт временно недоступен, задайте `disabled` и объясните причину рядом. Флажок и подпись перестают реагировать на нажатие.

```tsx
const reasonId = useId()

return (
  <>
    <Checkbox checked={false} disabled aria-describedby={reasonId}>
      Добавить график
    </Checkbox>
    <span id={reasonId}>Для графика пока нет данных.</span>
  </>
)
```

### Ошибка выбора

Если выбор нарушает правило формы, `invalid` выделяет рамку флажка. Оставьте флажок доступным для исправления и свяжите его с сообщением через `aria-describedby`.

```tsx
const [selected, setSelected] = useState(false)
const errorId = useId()

return (
  <>
    <Checkbox
      checked={selected}
      invalid={!selected}
      aria-describedby={selected ? undefined : errorId}
      onCheckedChange={setSelected}
    >
      Добавить график
    </Checkbox>
    {!selected && <span id={errorId}>Для этого отчёта нужен график.</span>}
  </>
)
```

## Доступность

Клавиша `Tab` переводит фокус на флажок, пробел меняет выбор. Без видимой подписи задайте доступное имя через `label`.

### Подсказка

В подсказке можно уточнить, как выбор повлияет на результат. Сам пункт должен быть понятен по подписи и без подсказки.

```tsx
<Checkbox
  tooltip="На графике будут данные за текущий месяц."
  checked={selected}
  onCheckedChange={setSelected}
>
  Добавить график
</Checkbox>
```

## Контракт и оформление

Размер видимой подписи задаёт `--qrl-comp-choice-label-font-size`. По умолчанию это 13 px при корневых 16 px. Размер текста в ячейках таблицы на подпись не влияет. См. [миграцию темы](../reference/typography.md#миграция-темы).

- `checked` обязателен. Остальные флаги по умолчанию выключены. `onCheckedChange(next, event)` получает новое значение и исходное событие, если оно доступно. Частичный выбор имеет приоритет над галочкой. Хранить его отдельно от состава группы рискованно — после изменения одного пункта общий флажок может устареть.
- После сброса формы флажок отражает текущее `checked`. Чтобы вернуть исходное значение, измените его в `onReset` формы. Смена подписи или подсказки сохраняет фокус.
- `label` задаёт доступное имя. Передайте видимую подпись текстом внутри `Checkbox`. Она становится доступным именем, если `label` не задан. Если уточняете имя, сохраните в нём видимый текст. Подпись принимает только строку. Ссылки и кнопки размещайте отдельно. Если у строки уже есть HTML-обёртка `<label>`, используйте Checkbox без `children`. События фокуса и клавиатуры доступны через `onFocus`, `onBlur`, `onKeyDown`. Атрибут `aria-keyshortcuts` только сообщает о комбинации. Её обработку реализует приложение.
- В режиме `readOnly` выводится изображение с именем. Управление фокусом, подсказка, обработчики, и ошибка в этом режиме не применяются. Не используйте его для временного запрета.
- Расстояние до подписи задаёт `--qrl-comp-checkbox-label-gap`. За рамку и знак отвечают `--qrl-comp-checkbox-size`, `--qrl-comp-checkbox-radius`, `--qrl-comp-checkbox-checked-bg`, `--qrl-comp-checkbox-check-color`. Для чтения действуют `--qrl-comp-checkbox-readonly-opacity` и `--qrl-comp-checkbox-readonly-empty-opacity` для пустой рамки. Недоступность настраивается через `--qrl-comp-checkbox-disabled-opacity`. См. [миграцию темы](../reference/states.md#миграция-темы). Проверьте контур `--qrl-comp-focus-ring` в обеих темах. Для локального оформления доступен `className`.

## Реализация и проверки

[Checkbox](../../../libs/ui/checkbox/src/Checkbox.tsx) объединяет Base UI и Tooltip. [CheckboxView](../../../libs/ui/checkbox/src/CheckboxView.tsx) рисует значение без интерактивного контрола. Состояние группы, проверка и запросы остаются у приложения.

[Истории](../../../apps/storybook-ui/stories/UI.Checkbox.stories.tsx) · [Проверки PK15 и PK18](../../../tools/storybook/stories/__tests__/visual/popup-kit.test.tsx) · [ADR 0183](../../decisions/0183-popup-kit.md) · [ADR 0260](../../decisions/0260-checkbox-readonly.md) · [ADR 0261](../../decisions/0261-checkbox-label.md)

## API

[Свойства Checkbox и значения по умолчанию](https://quarelle.github.io/ru/api/ui/variables/checkbox/#props)
