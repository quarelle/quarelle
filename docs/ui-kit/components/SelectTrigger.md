# SelectTrigger

## Использование

SelectTrigger показывает текущее значение и служит кнопкой для открытия собственного списка.

```tsx
import { SelectTrigger } from '@quarelle/ui'

;<SelectTrigger
  aria-haspopup="listbox"
  aria-expanded={open}
  onClick={toggleList}
>
  {language}
</SelectTrigger>
```

Для готового поля с выбором и поиском подойдёт [Select](Select.md). Если список уже есть, передайте кнопке текущее значение и свяжите её с этим списком.

## Варианты

Outline выделяет границы поля. Ghost подходит для панели инструментов, где элементы уже разделены отступами. В обоих вариантах шеврон вниз обозначает открытие списка.

```tsx
<>
  <SelectTrigger onClick={openList}>{language}</SelectTrigger>
  <SelectTrigger variant="ghost" start={<Languages />} onClick={openList}>
    {language}
  </SelectTrigger>
</>
```

## Композиция

### Значок языка

В Ghost передайте значок через `start`. Оставьте название языка в подписи, чтобы выбор был понятен без значка.

```tsx
<SelectTrigger variant="ghost" start={<Languages />}>
  {language}
</SelectTrigger>
```

## Поведение

### Длинное значение

Дайте кнопке достаточно места для выбранного названия. Если ширина ограничена, в Outline и Ghost сокращается только текст. Чтобы прочитать его целиком при наведении, переходе по Tab или удержании полсекунды, оберните кнопку в `Tooltip` с `overflowOnly`. Отключайте подсказку, пока открыт список.

```tsx
<Tooltip title={language} side="right" overflowOnly disabled={open}>
  <SelectTrigger
    variant="ghost"
    start={<Languages />}
    style={{ width: 164 }}
    onClick={openList}
  >
    {language}
  </SelectTrigger>
</Tooltip>
```

## Состояния

### Загрузка списка

Пока варианты недоступны, задайте `pending`. Спиннер заменяет стрелку. Кнопка сохраняет фокус. Пока идёт загрузка, щелчок, Enter, пробел и стрелка вниз не открывают список. Escape по-прежнему доступен родительской панели. Атрибуты `aria-busy` и `aria-disabled` сообщают о загрузке и запрете открытия.

```tsx
<SelectTrigger pending={loading} onClick={openList}>
  {language}
</SelectTrigger>
```

### Фоновое обновление

При `aria-busy` список можно открыть во время обновления. Спиннер занимает место стрелки. Стрелка возвращается при наведении или клавиатурном фокусе.

```tsx
<SelectTrigger aria-busy={refreshing} onClick={openList}>
  {language}
</SelectTrigger>
```

### Недоступный выбор

Если язык задан администратором, `disabled` запрещает открытие списка и исключает кнопку из обхода по Tab.

```tsx
<SelectTrigger disabled>{language}</SelectTrigger>
```

## Доступность

### Управление с клавиатуры

Откройте список клавишей Enter, выберите язык стрелками и подтвердите клавишей Enter. Escape закрывает список без изменения выбора. За навигацию и возврат фокуса отвечает список.

```tsx
import { Select } from '@base-ui/react/select'
import { Languages } from 'lucide-react'
import { SelectTrigger } from '@quarelle/ui'

;<Select.Trigger
  render={<SelectTrigger variant="ghost" start={<Languages />} />}
  aria-label={`Язык, ${language}`}
>
  {language}
</Select.Trigger>
```

## API

`SelectTriggerProps` расширяет атрибуты HTML-кнопки. По умолчанию `type="button"`, `variant="outline"`. Ссылка `ref` указывает на кнопку.

| Свойство        | Назначение                                              |
| --------------- | ------------------------------------------------------- |
| `variant`       | Оформление кнопки.                                      |
| `children`      | Текущее значение.                                       |
| `start`         | Декоративный значок только при явном `variant="ghost"`. |
| `pending`       | Показать ожидание и блокировать открытие.               |
| `disabled`      | Отключить кнопку и пропустить её при обходе по Tab.     |
| `type`          | Поведение кнопки в форме.                               |
| `onClick`       | Обработчик нажатия.                                     |
| `aria-busy`     | Показать фоновое обновление с доступным списком.        |
| `aria-expanded` | Открыт ли список.                                       |
| `aria-haspopup` | Тип открываемой панели.                                 |
| `aria-label`    | Доступное имя с назначением и текущим значением.        |

## Разработка

[Истории](../../../apps/storybook-ui/stories/UI.SelectTrigger.stories.tsx) · [ADR 0304](../../decisions/0304-public-select-trigger.md) · [Реализация](../../../libs/ui/select-trigger/src/SelectTrigger.tsx)

Проверяйте клавиатуру с реальным списком. В Pending проверьте блокировку до click и возврат рамки после снятия ожидания. В Busy выберите другой язык. В Overflow проверьте наведение, Tab и удержание без открытия списка. Сохраняйте доступное имя при обрезке и положение шеврона при смене ширины.
