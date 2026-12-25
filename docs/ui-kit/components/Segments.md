# Segments

## Использование

Сегменты объединяют несколько вариантов в одну строку и позволяют выбрать один из них.

```tsx
import { useState } from 'react'
import { Segments } from '@quarelle/ui'

export function ExportFormat() {
  const [format, setFormat] = useState('csv')

  return (
    <Segments
      aria-label="Формат выгрузки"
      value={format}
      onValueChange={setFormat}
      options={[
        { value: 'csv', label: 'CSV' },
        { value: 'xlsx', label: 'XLSX' },
      ]}
    />
  )
}
```

## Варианты

Сегменты подходят для коротких подписей, которые легко сравнить в одной строке. Для развёрнутых названий подойдёт группа радиокнопок. Если каждый вариант ведёт на отдельную страницу, выберите `SegmentedLinks`.

```tsx
<Segments
  aria-label="Формат выгрузки"
  disabled={exporting}
  value={format}
  onValueChange={setFormat}
  options={[
    { value: 'csv', label: 'CSV' },
    { value: 'json', label: 'JSON', disabled: !canExportJson },
    { value: 'xlsx', label: 'XLSX' },
  ]}
/>
```

## Поведение

### Недоступная группа

Если менять выбор временно нельзя, задайте `disabled` у всей группы. Рамка остаётся на выбранном сегменте. Нажатия и клавиши со стрелками не меняют значение.

```tsx
<Segments
  aria-label="Формат выгрузки"
  value={format}
  onValueChange={setFormat}
  disabled
  options={[
    { value: 'csv', label: 'CSV' },
    { value: 'xlsx', label: 'XLSX' },
  ]}
/>
```

### Если подпись не помещается

Группа растёт по самой длинной подписи. Оставляйте место для полных названий на всех языках. При ограниченной ширине появляется многоточие. Наведение или фокус с клавиатуры показывают полный текст. Варианты должны различаться без подсказки. Для длинных названий используйте группу радиокнопок.

Удержание сегмента в течение полусекунды показывает обрезанную подпись без смены выбора.

```tsx
<Segments
  aria-label="Формат выгрузки"
  value={format}
  onValueChange={setFormat}
  options={[
    { value: 'csv', label: 'CSV' },
    { value: 'xlsx', label: 'Книга Excel (XLSX)' },
  ]}
/>
```

## Доступность

Назовите группу через `aria-label` или свяжите её с видимым заголовком через `aria-labelledby`. При входе по Tab фокус получает выбранный доступный вариант. Если пункт в фокусе исчезает, фокус переходит к выбранному или ближайшему доступному варианту. Стрелки меняют выбор.

### Недоступный вариант

Свойство `disabled` у отдельного варианта исключает его из выбора. Стрелки пропускают недоступный сегмент и переводят выбор на следующий доступный.

```tsx
<Segments
  aria-label="Формат выгрузки"
  value={format}
  onValueChange={setFormat}
  options={[
    { value: 'csv', label: 'CSV' },
    { value: 'json', label: 'JSON', disabled: true },
    { value: 'xlsx', label: 'XLSX' },
  ]}
/>
```

## Контракт и оформление

- Задайте группе имя через `aria-label` или свяжите её с видимой подписью через `aria-labelledby`.
- У каждого варианта должен быть уникальный строковый `value`. Передавайте значение одного из вариантов и обновляйте его в `onValueChange`. Если значения нет в списке, рамка выбора исчезнет.
- Ширину задаёт контейнер. Высоту дорожки определяет `--qrl-comp-segments-height`, фон выбора — `--qrl-comp-segments-selected-bg`, движение рамки — `--qrl-comp-segments-indicator-transition`. При уменьшенном движении рамка меняет положение сразу.

## Реализация и проверки

[Компонент](../../../libs/ui/segments/src/Segments.tsx) · [Панель выгрузки](../../../libs/plugins/features/data-export/src/ExportPanel.tsx) · [Истории](../../../apps/storybook-ui/stories/UI.Segments.stories.tsx) · [Проверки](../../../apps/storybook-ui/stories/__tests__/visual/segments.test.tsx) · [ADR 0074](../../decisions/0074-segments-and-export-panel-sections.md)

## API

[Свойства Segments и значения по умолчанию](https://quarelle.github.io/ru/api/ui/functions/segments/#props)
