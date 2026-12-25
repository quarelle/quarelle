# Tooltip

## Использование

Всплывающая подсказка даёт краткое пояснение к элементу при наведении или фокусе с клавиатуры.

```tsx
import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  return (
    <Tooltip title="Данные с 1 по 30 июня">
      <Button onClick={openReport}>Отчёт за июнь</Button>
    </Tooltip>
  )
}
```

Дочерний элемент должен принимать `ref` и обработчики событий. У `Button` простую подсказку можно задать через `tooltip`. У `IconButton` её текст по умолчанию совпадает с `label`.

## Варианты

Выбирайте сторону, с которой подсказка оставит важные данные на виду. По умолчанию она появляется сверху. Если места мало, подсказка может сменить сторону.

```tsx
<Tooltip side="right" title="Данные с 1 по 30 июня">
  <Button onClick={openReport}>Отчёт за июнь</Button>
</Tooltip>
```

## Поведение

### Обрезанный текст

С `overflowOnly` подсказка появляется только при обрезке. Если текст снова помещается, подсказка исчезает. Чтобы прочитать название целиком, наведите указатель, перейдите к тексту клавишей Tab или удерживайте его полсекунды. Если удержание занято другим действием, задайте `longPress={false}`.

```tsx
import { Tooltip } from '@quarelle/ui'

export function ReportFile({ name }: { name: string }) {
  return (
    <Tooltip title={name} overflowOnly side="bottom">
      <span
        tabIndex={0}
        style={{
          display: 'block',
          maxWidth: 220,
          overflow: 'hidden',
          whiteSpace: 'nowrap',
          textOverflow: 'ellipsis',
        }}
      >
        {name}
      </span>
    </Tooltip>
  )
}
```

### Отключение подсказки

Отключайте подсказку через `disabled`, если пояснение уже видно на странице. Сам элемент остаётся доступным.

```tsx
import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({
  openReport,
  datesVisible,
}: {
  openReport: () => void
  datesVisible: boolean
}) {
  return (
    <Tooltip title="Данные с 1 по 30 июня" disabled={datesVisible}>
      <Button onClick={openReport}>Отчёт за июнь</Button>
    </Tooltip>
  )
}
```

### Положение у края окна

У края окна подсказка может сменить сторону, чтобы текст остался видимым. При `avoidCollisions={false}` выбранная сторона сохраняется, но часть текста может оказаться за границей окна.

```tsx
import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  return (
    <Tooltip
      title="Данные с 1 по 30 июня"
      side="left"
      align="start"
      sideOffset={12}
      alignOffset={4}
      avoidCollisions={false}
    >
      <Button onClick={openReport}>Отчёт за июнь</Button>
    </Tooltip>
  )
}
```

### Привязка к другому элементу

Подсказку можно привязать к другому элементу через `anchor`. Например, при наведении на имя файла подсказка появляется у его значка.

```tsx
import { useRef } from 'react'
import { Tooltip } from '@quarelle/ui'

export function ReportFile() {
  const icon = useRef<HTMLSpanElement>(null)
  return (
    <Tooltip anchor={icon} title="Таблица CSV · 84 КБ">
      <span tabIndex={0}>
        <span ref={icon} aria-hidden>
          📄
        </span>{' '}
        Заказы за июнь.csv
      </span>
    </Tooltip>
  )
}
```

### Следование за указателем

Если элемент занимает много места, например на диаграмме, задайте `followCursor`, чтобы подсказка следовала за указателем мыши. При фокусе с клавиатуры или касании положение задаёт `anchor` либо сам элемент.

```tsx
import { Tooltip } from '@quarelle/ui'

export function WeeklyOrders() {
  return (
    <Tooltip
      followCursor
      arrow={false}
      sideOffset={14}
      title="128 заказов за неделю"
    >
      <span
        tabIndex={0}
        role="img"
        aria-label="Заказы по дням недели"
        style={{ display: 'flex', alignItems: 'end', gap: 5 }}
      >
        {[12, 24, 16, 19, 27, 17, 13].map((count, day) => (
          <span
            key={day}
            style={{ width: 24, height: count * 2, background: 'currentColor' }}
          />
        ))}
      </span>
    </Tooltip>
  )
}
```

### Выделение текста

На подсказку можно перевести указатель, чтобы прочитать или скопировать текст. Разместите её так, чтобы она не перекрывала соседние кнопки. На переход по умолчанию отводится 150 мс. Увеличьте `closeDelay`, если расстояние до подсказки велико. Если вернуть указатель на исходный элемент, пока подсказка затухает, она снова проявится без ожидания. Ссылки и команды размещайте в поповере.

```tsx
import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  return (
    <Tooltip title="Код отчёта: JUN-2026-128" closeDelay={400}>
      <Button onClick={openReport}>Отчёт за июнь</Button>
    </Tooltip>
  )
}
```

### Управление извне

Если показ зависит от состояния приложения, управляйте видимостью через `open` и `onOpenChange`. Например, приложение может запомнить, что пользователь уже закрыл подсказку, и больше её не показывать.

```tsx
import { useState } from 'react'
import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  const [status, setStatus] = useState('ready')
  return (
    <>
      <Tooltip
        title="Данные с 1 по 30 июня"
        open={status === 'open'}
        onOpenChange={next => {
          if (status !== 'seen') setStatus(next ? 'open' : 'seen')
        }}
      >
        <Button onClick={openReport}>Отчёт за июнь</Button>
      </Tooltip>
      <Button disabled={status !== 'seen'} onClick={() => setStatus('ready')}>
        Сбросить пример
      </Button>
    </>
  )
}
```

### Начальная видимость

Свойство `defaultOpen` открывает подсказку при первом появлении элемента. После закрытия она снова доступна при наведении и фокусе.

```tsx
import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  return (
    <Tooltip title="Данные с 1 по 30 июня" defaultOpen>
      <Button onClick={openReport}>Отчёт за июнь</Button>
    </Tooltip>
  )
}
```

## Доступность

У элемента должно быть доступное имя без подсказки. Строка или число в `title` дополняют описание при фокусе. Для сложного содержимого задайте описание сами. Если у элемента есть `aria-describedby` или `aria-description`, включите в него всё пояснение. `Escape` отменяет показ или закрывает подсказку без перемещения фокуса. Новая автоматическая подсказка заменяет предыдущую. Когда её источник полностью уходит из видимой области, подсказка закрывается. При явном управлении через `open` за видимость отвечает приложение.

### Удержание на сенсорном экране

Свойство `longPress` позволяет прочитать подсказку без запуска действия. Удержание в течение полусекунды открывает подсказку, короткое касание активирует элемент. Прокрутка или касание за его пределами закрывает подсказку.

```tsx
import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  return (
    <Tooltip title="Данные с 1 по 30 июня" longPress>
      <Button onClick={openReport}>Отчёт за июнь</Button>
    </Tooltip>
  )
}
```

## Стилизация

### Ширина и стрелка

`maxWidth` задаёт предельную ширину. По умолчанию подсказка сужается, если у края окна места меньше. Длинные слова и имена файлов переносятся даже без пробелов. Если источник очевиден, стрелку можно скрыть через `arrow={false}`.

Если для чтения нужна прокрутка, открывайте текст по нажатию в [Popover](Popover.md). У Tooltip нет внутренней прокрутки, фокус остаётся на исходном элементе.

```tsx
import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  return (
    <Tooltip
      title="В отчёт вошли все заказы с 1 по 30 июня, включая отменённые."
      maxWidth={180}
      arrow={false}
    >
      <Button onClick={openReport}>Отчёт за июнь</Button>
    </Tooltip>
  )
}
```

## Как изменить и проверить

В [UI.Tooltip.stories.tsx](../../../apps/storybook-ui/stories/UI.Tooltip.stories.tsx) проверьте обе темы, Tab и Escape. В Playground нажмите Escape до появления подсказки. Для числового значения `0` ожидается видимый текст. В Playground измените delayDuration и очистите title. Убедитесь, что кнопка по-прежнему работает. На сенсорном экране сравните удержание с коротким касанием. Для локальной темы используйте UiPortalProvider из публичного входа /ui.

У самостоятельного `Tooltip` наведение включено по умолчанию. `interactive={false}` пропускает указатель к элементам под подсказкой и отключает выделение текста. Встроенные подсказки других компонентов сохраняют свои настройки. Устаревший `shown` остаётся для совместимости. При переходе на `open` обрабатывайте запросы через `onOpenChange`. См. [Popovers and tooltips](../../handbook/popovers-and-tooltips.md).

## API

[Свойства Tooltip и значения по умолчанию](https://quarelle.github.io/ru/api/ui/functions/tooltip/#props)
