# Button

## Использование

Кнопка запускает действие, например отправку формы, сохранение изменений или открытие диалогового окна.

```tsx
import { Button } from '@quarelle/ui'

export function SaveButton({ handleSave }: { handleSave: () => void }) {
  return <Button onClick={handleSave}>Сохранить</Button>
}
```

## Варианты

**Outline** выделяет основное действие рамкой. Это вариант по умолчанию.

**Ghost** убирает рамку и подходит для второстепенных действий.

**Overlay**. Непрозрачный фон и тень отделяют кнопку от текста или изображения под ней.

```tsx
<>
  <Button variant="outline" onClick={handleSave}>
    Сохранить
  </Button>
  <Button variant="ghost" onClick={handleSave}>
    Сохранить
  </Button>
  <Button variant="overlay" onClick={handleSave}>
    Сохранить
  </Button>
</>
```

## Композиция

Подпись можно дополнить иконкой, индикатором или текстом. `start` размещает элемент перед подписью, `end` — после неё. Не вкладывайте ссылки и кнопки. Для действия без подписи выберите `IconButton`.

```tsx
import { RotateCw } from 'lucide-react'
import { Button } from '@quarelle/ui'

export function RetryButton({
  count,
  retryUploads,
}: {
  count: number
  retryUploads: () => void
}) {
  return (
    <Button
      start={<RotateCw width={16} height={16} aria-hidden />}
      end={count > 0 ? `(${count})` : null}
      onClick={retryUploads}
    >
      Повторить
    </Button>
  )
}
```

### Иерархия действий

В пределах одной задачи выделяйте рамкой не более одной команды. Если цель — опубликовать документ, сохранение черновика остаётся альтернативой.

```tsx
<div>
  <Button onClick={publishDocument}>Опубликовать</Button>
  <Button variant="ghost" onClick={saveDraft}>
    Сохранить черновик
  </Button>
</div>
```

Для равнозначных действий выбирайте одинаковое оформление. Например, при просмотре страниц оба направления одинаково важны.

```tsx
<div>
  <Button
    variant="ghost"
    disabled={page === 1}
    onClick={() => setPage(page - 1)}
  >
    Предыдущая
  </Button>
  <Button
    variant="ghost"
    disabled={page === 5}
    onClick={() => setPage(page + 1)}
  >
    Следующая
  </Button>
</div>
```

[Как определить границы задачи](../patterns/actions.md#иерархия-действий)

## Поведение

### Длинная подпись

Ширину кнопки и кнопки-ссылки задаёт содержимое. Если кнопки не помещаются рядом, разрешите им перейти на отдельные строки. Подпись переносится, только когда ширина самой кнопки или её контейнера ограничена. Во время сохранения кнопка сохраняет высоту.

```tsx
<div style={{ maxWidth: 184 }}>
  <Button onClick={saveSeries} pending={saving} start={<Save aria-hidden />}>
    Сохранить изменения для всех встреч
  </Button>
</div>
```

### Навигация

Команду на текущей странице передайте в `onClick`. По умолчанию кнопка имеет `type="button"`. Для перехода по адресу задайте `href`, чтобы сохранить возможности обычной ссылки, включая открытие в новой вкладке. В этом режиме недоступны `pending` и `disabled`. Для перехода внутри текста подходит [TextLink](TextLink.md).

```tsx
<>
  <Button href="https://developer.mozilla.org/" target="_top">
    Открыть MDN
  </Button>
  <Button
    href="https://developer.mozilla.org/en-US/docs/Web/HTML"
    target="_blank"
    rel="noopener"
    end={<span aria-hidden>↗</span>}
  >
    Открыть справочник HTML в новой вкладке
  </Button>
</>
```

### Опасные действия

Для необратимой потери данных задайте `tone="danger"` и прямо назовите последствие в подписи. Перед удалением назовите строку и запросите подтверждение. Показывайте ожидание на кнопке подтверждения. Индикация загрузки сохраняет обычный цвет.

У Ghost и Overlay красной становится подпись, у Outline ещё и рамка. При наведении у всех трёх вариантов появляется красная подсветка. Тень Overlay остаётся нейтральной.

```tsx
<Button variant="overlay" tone="danger" onClick={requestRowDeletion}>
  Удалить строку
</Button>
```

### Недоступность

По умолчанию `disabled` блокирует действие и исключает кнопку из обхода по Tab. `focusableWhenDisabled` сохраняет возможность фокусировки. `tooltipWhenDisabled` также разрешает подсказку. Свяжите причину блокировки с кнопкой через `aria-describedby`.

```tsx
const reasonId = useId()
const reason = 'Выберите хотя бы одну строку'
const disabled = selectedCount === 0

return (
  <>
    <Button
      disabled={disabled}
      tooltipWhenDisabled
      tooltip={disabled ? reason : undefined}
      aria-describedby={disabled ? reasonId : undefined}
      onClick={exportSelected}
    >
      Выгрузить выбранные строки
    </Button>
    {disabled && (
      <span hidden id={reasonId}>
        {reason}
      </span>
    )}
  </>
)
```

### Асинхронные действия

Состоянием запроса управляет приложение. Кнопка не отслеживает Promise из `onClick`.

| Режим       | Индикация                  | Повторное нажатие   |
| ----------- | -------------------------- | ------------------- |
| `pending`   | Спиннер вместо содержимого | Игнорируется        |
| `aria-busy` | Спиннер в покое            | Вызывает обработчик |

#### Блокировка повторного запуска

На время команды `pending` заменяет содержимое спиннером и блокирует повторный запуск. Кнопка сохраняет ширину и фокус. Если она открывает меню, `pending` блокирует открытие мышью и с клавиатуры. Она сообщает о занятости через `aria-busy` и о запрете повтора через `aria-disabled`. Снимайте ожидание в `finally`. Сообщите об ошибке рядом с данными или в уведомлении.

```tsx
import { useState } from 'react'
import { Button } from '@quarelle/ui'

export function ExportButton({
  exportReport,
}: {
  exportReport: () => Promise<void>
}) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(false)

  async function handleExport() {
    setPending(true)
    setError(false)
    try {
      await exportReport()
    } catch {
      setError(true)
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <Button pending={pending} onClick={handleExport}>
        Выгрузить отчёт
      </Button>
      {error && (
        <p role="alert">Не удалось выгрузить отчёт. Повторите попытку.</p>
      )}
    </>
  )
}
```

#### Фоновая операция

При `aria-busy` кнопка остаётся доступной. В покое виден спиннер. При наведении или фокусе с клавиатуры возвращается содержимое кнопки. Пока готовится отчёт, можно открыть панель выгрузки.

```tsx
<Button aria-busy={isExporting} onClick={openExportPanel}>
  Открыть панель выгрузки
</Button>
```

В гриде сначала определите, что меняется. При сортировке статус запроса показывается под шапкой,
при правке ячейки — в ячейке. На кнопке, которая только запускает действие, индикатор не нужен.
Для самостоятельного процесса, например выгрузки, ожидание можно показать на самой кнопке.
После ответа индикатор плавно исчезает. Красной отметки на кнопке нет.

При миграции удалите проп `failed` и снимайте `pending` при любом ответе ([Buttons and feedback](../../handbook/buttons-and-feedback.md)).
Частая ошибка — передать только `aria-busy` и ожидать блокировки повторного вызова. Для блокировки используйте `pending`.

## Доступность

Проверяйте Tab, видимый фокус, Enter и Space. Декоративную иконку в `start` или `end` скройте от скринридера через `aria-hidden`.
Подсказка `tooltip` дополняет подпись, сторону задаёт `tooltipSide`. При `pending` подсказка скрыта.

```tsx
<Button onClick={addRow}>Добавить строку</Button>
```

## Стилизация

Размер и форму задают `--qrl-comp-button-size`, `--qrl-comp-button-radius-square`,
`--qrl-comp-button-padding-x` и `--qrl-comp-button-gap`.
Первый цвет спиннера `--qrl-comp-pending-spinner-1` по умолчанию берётся из `--qrl-sys-info`. Остальные три — из оттенков sky, indigo и violet.
Для одноцветного индикатора на конкретной кнопке назначьте ей класс и переопределите все четыре токена.
Учитывайте контраст фона обеих тем и системный режим принудительных цветов.

```css
.retry {
  --qrl-comp-pending-spinner-1: var(--qrl-sys-info);
  --qrl-comp-pending-spinner-2: var(--qrl-sys-info);
  --qrl-comp-pending-spinner-3: var(--qrl-sys-info);
  --qrl-comp-pending-spinner-4: var(--qrl-sys-info);
}
```

## Разработка и проверка

[Button.tsx](../../../libs/ui/button/src/Button.tsx) разделяет действие и ссылку.
Действие использует Base UI Button, Tooltip и общий [useButtonStates](../../../libs/ui/button-states/src/useButtonStates.ts).
В плагине учитывайте подмену роли Button через `useUiComponent`. Сохраняйте ref и обработчики цели.

В [UI.Button.stories.tsx](../../../apps/storybook-ui/stories/UI.Button.stories.tsx) откройте Variants.
Сравните Outline, Ghost и Overlay у действий и ссылок. В Composition сравните иконку, количество и оба дополнения вместе. В Variants проверьте столбец «Запустить» в каждой строке и повторите действие после завершения.
Проверьте отсутствие сдвига подписи и повторного запуска во время ожидания.
См. [визуальные тесты](../../../apps/storybook-grid/stories/__tests__/visual/button.test.tsx),
[Buttons and feedback](../../handbook/buttons-and-feedback.md),
[Waiting, errors and cancelling](../../handbook/waiting-errors-and-cancelling.md) и [Principles and tokens](../../handbook/principles-and-tokens.md).

## API

[Свойства Button и значения по умолчанию](https://quarelle.github.io/ru/api/ui/variables/button/#props)
