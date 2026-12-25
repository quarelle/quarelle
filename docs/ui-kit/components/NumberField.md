# NumberField

## Использование

NumberField позволяет вводить число с клавиатуры или изменять его с заданным шагом.

```tsx
import { NumberField } from '@quarelle/ui'

;<NumberField label="Количество" defaultValue={12} />
```

Для обычных чисел результат имеет тип `number`. Если нужны значащие нули или величины за пределами безопасных целых, выберите [DecimalField](DecimalField.md). При очистке оба поля возвращают `null`.

## Композиция

### Единицы измерения

Выберите единицу измерения через `unit`. Поле показывает её рядом с числом на языке `locale`. При вставке можно указать ту же единицу или только число. Пересчёт между единицами выполняет приложение.

```tsx
import { NumberField } from '@quarelle/ui'

;<NumberField
  label="Масса"
  defaultValue={12}
  format={{ style: 'unit', unit: 'kilogram' }}
/>
```

### Своя единица измерения

Если в `Intl` нет нужного обозначения, передайте его через `format.label`. Приложение отвечает за перевод подписи. В форму и обработчики попадает только числовое значение.

```tsx
import { NumberField } from '@quarelle/ui'

;<NumberField
  label="Количество"
  defaultValue={12}
  format={{ style: 'unit', label: 'шт.' }}
/>
```

## Поведение

### Ввод и подтверждение

Нажмите «+» три раза. Предварительная стоимость вырастет с 200 до 500 ₽, а подтверждённая останется прежней. Нажмите Enter в поле или переведите фокус за его пределы, чтобы подтвердить количество. Escape отменяет всю серию изменений.

```tsx
import { useState } from 'react'
import { NumberField } from '@quarelle/ui'

const unitPrice = 100
const money = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
})

function total(count: number | null) {
  return count === null ? '—' : money.format(count * unitPrice)
}

function Order() {
  const [quantity, setQuantity] = useState<number | null>(2)
  const [confirmed, setConfirmed] = useState<number | null>(2)

  return (
    <>
      <NumberField
        label="Количество"
        min={0}
        max={9999}
        maxFractionDigits={0}
        value={quantity}
        onValueChange={setQuantity}
        onValueCommitted={setConfirmed}
      />
      <p>Цена за штуку · {money.format(unitPrice)}</p>
      <p>
        Предварительная стоимость · <output>{total(quantity)}</output>
      </p>
      <p>
        Подтверждённая стоимость · <output>{total(confirmed)}</output>
      </p>
    </>
  )
}
```

### Отправка и сброс формы

Для отправки всей формы используйте `onSubmit`. Вызов `requestSubmit()` передаёт текущее допустимое значение без выхода из поля. При последующем выходе может сработать `onValueCommitted`. Чтобы не отправить данные дважды, выберите один обработчик для сохранения.

Щелчок по «Сбросить» возвращает `defaultValue` без подтверждения правки. В управляемом поле приложение задаёт `value` в `onReset`. Если перейти к кнопке по Tab, выход из поля подтверждает правку ещё до нажатия кнопки.

```tsx
<Form
  onSubmit={event => {
    event.preventDefault()
    save(new FormData(event.currentTarget).get('amount'))
  }}
>
  <NumberField
    name="amount"
    label="Количество"
    defaultValue={12}
    min={0}
    maxFractionDigits={0}
    required
  />
  <Button type="submit">Применить</Button>
  <Button type="reset" variant="ghost">
    Сбросить
  </Button>
</Form>
```

### Региональный формат

`locale` определяет разделители групп и дробной части. Вставляйте число в формате поля. При смене локали начатая правка сохраняет исходные разделители до подтверждения.

```tsx
import { NumberField } from '@quarelle/ui'

;<>
  <NumberField
    label="ru-RU"
    locale="ru-RU"
    defaultValue={1234567.5}
    minFractionDigits={2}
  />
  <NumberField
    label="en-US"
    locale="en-US"
    defaultValue={1234567.5}
    minFractionDigits={2}
  />
</>
```

### Проценты

Для доли `0.125` выберите `format={{ style: 'percent' }}`. Если приложение уже хранит `12.5`, добавьте `format={{ style: 'unit', unit: 'percent' }}`. Введите 15 в оба поля и нажмите Enter. Первое вернёт `0.15`, второе — `15`.

```tsx
import { NumberField } from '@quarelle/ui'

;<>
  <NumberField
    label="Доля"
    defaultValue={0.125}
    format={{ style: 'percent' }}
  />
  <NumberField
    label="Процентное значение"
    defaultValue={12.5}
    format={{ style: 'unit', unit: 'percent' }}
  />
</>
```

### Шаг и точность процентов

Границы и шаг задаются в долях. Шаг 0,01 добавляет один процентный пункт. Точность задаётся для числа перед знаком %. Выделите всё значение и вставьте `12,50 %` или `12,50`. В обоих случаях поле вернёт `0.125`.

```tsx
import { NumberField } from '@quarelle/ui'

;<NumberField
  label="Ставка"
  format={{ style: 'percent' }}
  defaultValue={0.125}
  min={0}
  max={1}
  minFractionDigits={2}
  maxFractionDigits={2}
/>
```

### Диапазон и шаг

Стрелки ↑ и ↓ и кнопки изменяют число на величину шага. Последний шаг останавливается на границе. Вручную можно ввести любое допустимое значение внутри диапазона.

```tsx
import { NumberField } from '@quarelle/ui'

;<NumberField label="Количество" defaultValue={12} min={0} max={20} step={5} />
```

### Точность

`minFractionDigits` дополняет отображение нулями после подтверждения. `maxFractionDigits` ограничивает ввод, включая конечные нули. При превышении лимита поле сохраняет текст для исправления.

```tsx
import { NumberField } from '@quarelle/ui'

;<NumberField
  label="Количество"
  defaultValue={12}
  minFractionDigits={2}
  maxFractionDigits={2}
/>
```

### Целые числа

Задайте `maxFractionDigits={0}`, чтобы принимать только целые числа. Шаг 1 сам по себе допускает дроби. Значения с потерей точности можно редактировать в DecimalField.

```tsx
import { NumberField } from '@quarelle/ui'

;<NumberField label="Количество" defaultValue={12} maxFractionDigits={0} />
```

### Длинная подпись и значение

Длинная подпись переносится над полем. В узком поле после многоточия остаётся единица измерения. Наведите указатель или перейдите в поле клавишей Tab, чтобы увидеть полное значение. При редактировании строка прокручивается за кареткой. Нажмите плюс или минус, чтобы увидеть последние разряды после шага.

```tsx
import { NumberField } from '@quarelle/ui'

;<div style={{ width: 184, maxWidth: '100%' }}>
  <NumberField
    label="Масса груза вместе с упаковкой"
    defaultValue={123456789012345}
    format={{ style: 'unit', unit: 'kilogram' }}
  />
</div>
```

## Состояния

### Обязательное поле

Пустое поле блокирует отправку формы. Нажмите Enter, чтобы увидеть ошибку, затем введите число. Без кнопок шага значение по-прежнему можно менять стрелками.

```tsx
import { NumberField } from '@quarelle/ui'

;<NumberField label="Количество" required showStepper={false} />
```

### Ошибка

При вводе за пределами диапазона поле показывает ошибку после Enter или выхода из группы. Пока число вне диапазона, ошибка остаётся видимой. Она исчезнет сразу после исправления. Escape отменяет правку. Для ошибки приложения задайте `invalid` и свяжите сообщение с полем через `aria-describedby`.

```tsx
import { NumberField } from '@quarelle/ui'

;<NumberField label="Количество" defaultValue={20} max={12} />
```

### Только для чтения

Значение доступно для выделения и копирования. Кнопки и стрелки не меняют число.

```tsx
import { NumberField } from '@quarelle/ui'

;<NumberField label="Количество" defaultValue={12} readOnly />
```

### Недоступное поле

Поле пропускается при обходе клавишей Tab и исключается из данных формы.

```tsx
import { NumberField } from '@quarelle/ui'

;<NumberField label="Количество" defaultValue={12} disabled />
```

## Доступность

Задайте `label`, свяжите внешний label с полем через id или укажите `aria-label`. Tab перемещает фокус внутри группы. У границы диапазона фокус возвращается с отключаемой кнопки на ввод.

## API

[Свойства NumberField и значения по умолчанию](https://quarelle.github.io/ru/api/ui/variables/numberfield/#props)

[Общие правила полей ввода](../patterns/fields.md)

Управляемое поле получает `value` и `onValueChange`, неуправляемое — `defaultValue`. Для сохранения отдельного поля используйте `onValueCommitted`. При передаче `name` форма отправляет десятичную запись с точкой, для пустого поля — пустую строку. Для серверного рендера явно задайте `locale` и `lang`.

[Истории](../../../apps/storybook-ui/stories/UI.NumberField.stories.tsx) · [Docs и API](../../../apps/storybook-ui/stories/UI.NumberField.mdx) · [Единицы](../../decisions/0283-numeric-field-units.md) · [Проценты](../../decisions/0282-numeric-field-percent.md) · [Контракт](../../decisions/0279-public-numeric-fields.md)
