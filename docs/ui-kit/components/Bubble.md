# Bubble

## Использование

Индикатор показывает состояние или количество объектов рядом с элементом интерфейса.

```tsx
import { Bubble } from '@quarelle/ui'

export function RowCount({ count }: { count: number }) {
  return <Bubble>{count}</Bubble>
}
```

[IconButton](IconButton.md) сам размещает индикатор у значка. Второй Bubble поверх кнопки не нужен.

## Варианты

- `accent`. Основной тон для количества, например числа выбранных строк.
- `active`. Настройка действует. Например, к списку применён фильтр.
- `draft`. Изменения ещё не применены.
- `error`. Есть ошибки. Счётчик может показывать их количество.

```tsx
<>
  <Bubble size="dot" tone="active" />
  <Bubble tone="draft">3</Bubble>
  <Bubble tone="error" max={999}>
    128
  </Bubble>
</>
```

## Композиция

### Точка

Точка обозначает состояние. Используйте `size="dot"` без `children`. Например, на кнопке фильтра она показывает, что в списке видна только часть заказов. В режиме высокой контрастности точка принимает системный цвет текста, а тон `error` — цвет отметки.

У [IconButton](IconButton.md) точка появляется при `active` без положительного `count`. При отключении фильтра снимите
`active`. Состояние переключателя для скринридера передайте через `aria-pressed`.

```tsx
import { useState } from 'react'
import { Funnel } from 'lucide-react'
import { IconButton } from '@quarelle/ui'

export function OrderFilter() {
  const [active, setActive] = useState(true)

  return (
    <div>
      <IconButton
        label="Только открытые заказы"
        active={active}
        aria-pressed={active}
        onClick={() => setActive(!active)}
      >
        <Funnel />
      </IconButton>
      <span>{active ? 'Только открытые заказы' : 'Все заказы'}</span>
    </div>
  )
}
```

### Счётчик

Покажите число, если от количества зависит решение пользователя. Например, перед сбросом фильтров полезно знать, сколько условий будет снято. Для сокращённого значения на кнопке сохраните точное число в подсказке и доступном имени.

У `IconButton` значения выше 99 отображаются как «99+». Чтобы при нуле скрыть и точку, снимите `active`.

```tsx
import { useState } from 'react'
import { Funnel } from 'lucide-react'
import { Bubble, Button, IconButton } from '@quarelle/ui'

export function FilterCount() {
  const [count, setCount] = useState(99)
  const [open, setOpen] = useState(false)
  const label = 'Активные фильтры, всего ' + count

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
      <Bubble tone="active" max={Infinity}>
        {count}
      </Bubble>
      <IconButton
        active
        count={count}
        label={count > 99 ? label + ' · 99+' : label}
        tooltip={label}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Funnel />
      </IconButton>
      <Button onClick={() => setCount(count === 99 ? 100 : 99)}>
        {count === 99 ? 'Добавить фильтр' : 'Убрать фильтр'}
      </Button>
      {open && <span>{label}</span>}
    </div>
  )
}
```

## Поведение

### Ограничение значения

Свойство `max` задаёт порог сокращения. По умолчанию значения выше 99 отображаются как «99+». Отрицательные числа сохраняются целиком. Для точного значения передайте `max={Infinity}`.

```tsx
import { Bubble } from '@quarelle/ui'

export function BalanceChange({ delta }: { delta: number }) {
  return <Bubble max={999}>{delta}</Bubble>
}
```

### Компактная запись

Режим `compact` помогает быстро оценить величину числа. Формат сокращений задаёт `lang`. Если его пропустить, применяется регион из `UiLocaleProvider` или унаследованный язык. Например, 1250 отображается как «1,3 тыс.» на русском и «1.3K» на английском. В этом режиме `max` не действует. Скринридер получает точное число. Формат сохраняет до одной цифры после запятой.

```tsx
import { Bubble } from '@quarelle/ui'

export function BalanceChange({ delta }: { delta: number }) {
  return (
    <Bubble compact lang="ru">
      {delta}
    </Bubble>
  )
}
```

### В узкой строке

Точка и счётчик сохраняют ширину, когда места мало. Разрешите соседней подписи переноситься. Если для самого числа не хватает места, выберите `max` или `compact` с учётом языка и знака числа.

```tsx
<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
  <span>Сообщения за неделю</span>
  <Bubble compact lang="ru">
    {1250}
  </Bubble>
</div>
```

## Как изменить и проверить

При переходе на [новый тип BubbleProps](../../handbook/lists-and-selection.md) замените `<Bubble size="dot">{count}</Bubble>` на `<Bubble size="dot" />` для состояния или `<Bubble>{count}</Bubble>` для количества. Если вид зависит от условия, выбирайте между этими двумя вариантами целиком. В JavaScript точка игнорирует содержимое.

Для подмены индикатора в приложении доступен тип `BubbleProps` из `@quarelle/ui`.

В [Bubble.module.css](../../../libs/ui/bubble/src/Bubble.module.css) проверьте цвета тонов и
`--qrl-comp-bubble-font-size`. При подмене роли сохраните `ref`, класс, стиль, атрибуты
и содержимое на корневом элементе ([Replacing components and icons](../../handbook/replacing-components-and-icons.md)).
За положение на кнопке отвечает [IconButton](../../handbook/buttons-and-feedback.md).

В [UI.Bubble.stories.tsx](../../../apps/storybook-ui/stories/UI.Bubble.stories.tsx) проверьте, что при
выборе точки поля `value` и `max` скрыты. В Compact сравните оба языка и смените знак. В Limit проверьте границы 99 и 999. В Overflow проверьте [ширину индикатора](../../handbook/buttons-and-feedback.md). В Dot переключите фильтр с клавиатуры. В Count пройдите
порог в обе стороны и проверьте подсказку. В Variants сравните точку и оба числа в четырёх
тонах на светлом и тёмном фоне.

## API

[Свойства Bubble и значения по умолчанию](https://quarelle.github.io/ru/api/ui/variables/bubble/#props)
