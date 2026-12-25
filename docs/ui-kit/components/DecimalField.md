# DecimalField

## Использование

DecimalField позволяет вводить точные десятичные значения и сохраняет все цифры, включая конечные нули.

```tsx
import { DecimalField } from '@quarelle/ui'

;<DecimalField label="Масса" defaultValue="12.50" />
```

Для обмена с приложением передавайте десятичную строку с точкой без группировки. Для обычной арифметики JavaScript подходит [NumberField](NumberField.md). При очистке оба поля возвращают `null`.

## Композиция

### Единицы измерения

Выберите единицу измерения через `unit`. Поле показывает её рядом с числом на языке `locale`. При вставке можно указать ту же единицу или только число. Пересчёт между единицами выполняет приложение.

```tsx
import { DecimalField } from '@quarelle/ui'

;<DecimalField
  label="Масса"
  defaultValue="12.50"
  format={{ style: 'unit', unit: 'kilogram' }}
/>
```

### Своя единица измерения

Если в `Intl` нет нужного обозначения, передайте его через `format.label`. Приложение отвечает за перевод подписи. В форму и обработчики попадает только числовое значение.

```tsx
import { DecimalField } from '@quarelle/ui'

;<DecimalField
  label="Цена за квадратный метр"
  defaultValue="250.00"
  format={{ style: 'unit', label: '₽/м²' }}
/>
```

## Поведение

### Ввод и подтверждение

При вводе, нажатии кнопок и стрелок `onValueChange` сразу передаёт новое допустимое значение. Нажмите Enter в поле или переведите фокус за пределы группы, чтобы один раз вызвать `onValueCommitted`. Escape отменяет всю правку.

```tsx
import { useState } from 'react'
import { DecimalField } from '@quarelle/ui'

function Editor() {
  const [value, setValue] = useState<string | null>('12.50')
  const [saved, save] = useState<string | null>('12.50')

  return (
    <>
      <DecimalField
        label="Масса"
        value={value}
        onValueChange={setValue}
        onValueCommitted={save}
      />
      <output>{JSON.stringify(value)}</output>
      <output>{JSON.stringify(saved)}</output>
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
  <DecimalField
    name="amount"
    label="Сумма"
    defaultValue="12.50"
    min="0"
    maxFractionDigits={2}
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
import { DecimalField } from '@quarelle/ui'

;<>
  <DecimalField
    label="ru-RU"
    locale="ru-RU"
    defaultValue="1234567.5"
    minFractionDigits={2}
  />
  <DecimalField
    label="en-US"
    locale="en-US"
    defaultValue="1234567.5"
    minFractionDigits={2}
  />
</>
```

### Валюта

`currency` задаёт валюту суммы, а `locale` определяет положение знака и разделители. Для однозначного обозначения выберите `currencyDisplay="code"` внутри `format`. Поле передаёт в форму и колбэки только десятичную строку.

```tsx
import { DecimalField } from '@quarelle/ui'

;<>
  <DecimalField
    label="ru-RU"
    locale="ru-RU"
    defaultValue="-1234.5"
    format={{ style: 'currency', currency: 'USD' }}
  />
  <DecimalField
    label="en-US"
    locale="en-US"
    defaultValue="-1234.5"
    format={{ style: 'currency', currency: 'USD' }}
  />
  <DecimalField
    label="en-US · USD"
    locale="en-US"
    defaultValue="-1234.5"
    format={{ style: 'currency', currency: 'USD', currencyDisplay: 'code' }}
  />
</>
```

### Точность суммы

По умолчанию шаг равен 1 для JPY, 0,01 для USD и 0,001 для KWD. `maxFractionDigits` меняет допустимую точность и стандартный шаг. Шаг можно задать отдельно через `step`. При смене валюты поле сохраняет сумму и показывает ошибку, если дробных знаков слишком много.

```tsx
import { DecimalField } from '@quarelle/ui'

;<>
  <DecimalField
    label="JPY"
    defaultValue="12"
    format={{ style: 'currency', currency: 'JPY' }}
  />
  <DecimalField
    label="USD"
    defaultValue="12"
    format={{ style: 'currency', currency: 'USD' }}
  />
  <DecimalField
    label="KWD"
    defaultValue="12"
    format={{ style: 'currency', currency: 'KWD' }}
  />
</>
```

### Вставка суммы

Выделите сумму целиком и вставьте `1 234,50 ₽`, `1234,50 RUB` или `1234,50`. Поле отклонит другую валюту и сохранит исходную сумму.

```tsx
import { DecimalField } from '@quarelle/ui'

;<DecimalField
  label="RUB"
  locale="ru-RU"
  defaultValue="12"
  format={{ style: 'currency', currency: 'RUB' }}
/>
```

### Проценты

Для доли `"0.125"` выберите `format={{ style: 'percent' }}`. Если приложение уже хранит `"12.5"`, добавьте `format={{ style: 'unit', unit: 'percent' }}`. Введите 15 в оба поля и нажмите Enter. Первое вернёт `"0.15"`, второе — `"15"`.

```tsx
import { DecimalField } from '@quarelle/ui'

;<>
  <DecimalField
    label="Доля"
    defaultValue="0.125"
    format={{ style: 'percent' }}
  />
  <DecimalField
    label="Процентное значение"
    defaultValue="12.5"
    format={{ style: 'unit', unit: 'percent' }}
  />
</>
```

### Шаг и точность процентов

Границы и шаг задаются в долях. Шаг 0,01 добавляет один процентный пункт. Точность задаётся для числа перед знаком %. Выделите всё значение и вставьте `12,50 %` или `12,50`. В обоих случаях поле вернёт `"0.1250"`.

```tsx
import { DecimalField } from '@quarelle/ui'

;<DecimalField
  label="Ставка"
  format={{ style: 'percent' }}
  defaultValue="0.125"
  min="0"
  max="1"
  minFractionDigits={2}
  maxFractionDigits={2}
/>
```

### Диапазон и шаг

Стрелки ↑ и ↓ и кнопки изменяют число на величину шага. Последний шаг останавливается на границе. Вручную можно ввести любое допустимое значение внутри диапазона.

```tsx
import { DecimalField } from '@quarelle/ui'

;<DecimalField label="Масса" defaultValue="12" min="0" max="20" step="5" />
```

### Точность

`minFractionDigits` дополняет отображение нулями после подтверждения. `maxFractionDigits` ограничивает ввод, включая конечные нули. При превышении лимита поле сохраняет текст для исправления.

```tsx
import { DecimalField } from '@quarelle/ui'

;<DecimalField
  label="Масса"
  defaultValue="12.50"
  minFractionDigits={2}
  maxFractionDigits={2}
/>
```

### Шаг без округления

Строка сохраняет все цифры и конечные нули. Прибавьте сотую к числу за пределами безопасных целых JavaScript и вычтите её обратно без округления.

```tsx
import { DecimalField } from '@quarelle/ui'

;<DecimalField label="Масса" defaultValue="9007199254740993.01" step="0.01" />
```

### Длинная подпись и значение

Длинная подпись переносится над полем. В узком поле после многоточия остаётся единица измерения. Наведите указатель или перейдите в поле клавишей Tab, чтобы увидеть полное значение. При редактировании строка прокручивается за кареткой. Нажмите плюс или минус, чтобы увидеть последние разряды после шага.

```tsx
import { DecimalField } from '@quarelle/ui'

;<div style={{ width: 184, maxWidth: '100%' }}>
  <DecimalField
    label="Стоимость квадратного метра помещения"
    defaultValue="123456789012345.00"
    format={{ style: 'unit', label: '₽/м²' }}
  />
</div>
```

## Состояния

### Обязательное поле

Пустое поле блокирует отправку формы. Нажмите Enter, чтобы увидеть ошибку, затем введите число. Без кнопок шага значение по-прежнему можно менять стрелками.

```tsx
import { DecimalField } from '@quarelle/ui'

;<DecimalField label="Масса" required showStepper={false} />
```

### Ошибка

При вводе за пределами диапазона поле показывает ошибку после Enter или выхода из группы. Пока число вне диапазона, ошибка остаётся видимой. Она исчезнет сразу после исправления. Escape отменяет правку. Для ошибки приложения задайте `invalid` и свяжите сообщение с полем через `aria-describedby`.

```tsx
import { DecimalField } from '@quarelle/ui'

;<DecimalField label="Масса" defaultValue="20" max="12" />
```

### Только для чтения

Значение доступно для выделения и копирования. Кнопки и стрелки не меняют число.

```tsx
import { DecimalField } from '@quarelle/ui'

;<DecimalField label="Масса" defaultValue="12.50" readOnly />
```

### Недоступное поле

Поле пропускается при обходе клавишей Tab и исключается из данных формы.

```tsx
import { DecimalField } from '@quarelle/ui'

;<DecimalField label="Масса" defaultValue="12.50" disabled />
```

## Доступность

Задайте `label`, свяжите внешний label с полем через id или укажите `aria-label`. Tab перемещает фокус внутри группы. У границы диапазона фокус возвращается с отключаемой кнопки на ввод.

## API

[Свойства DecimalField и значения по умолчанию](https://quarelle.github.io/ru/api/ui/variables/decimalfield/#props)

[Общие правила полей ввода](../patterns/fields.md)

Управляемое поле получает `value` и `onValueChange`, неуправляемое — `defaultValue`. Для сохранения отдельного поля используйте `onValueCommitted`. При передаче `name` форма отправляет десятичную запись с точкой, для пустого поля — пустую строку. Для серверного рендера явно задайте `locale` и `lang`.

[Истории](../../../apps/storybook-ui/stories/UI.DecimalField.stories.tsx) · [Docs и API](../../../apps/storybook-ui/stories/UI.DecimalField.mdx) · [Валютный формат](../../decisions/0281-decimal-field-currency.md) · [Единицы](../../decisions/0283-numeric-field-units.md) · [Проценты](../../decisions/0282-numeric-field-percent.md) · [Контракт](../../decisions/0279-public-numeric-fields.md)
