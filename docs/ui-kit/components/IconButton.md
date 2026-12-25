# IconButton

## Использование

Кнопка со значком запускает действие без видимой подписи и показывает его название в подсказке.

```tsx
import { useState } from 'react'
import { Star } from 'lucide-react'
import { IconButton } from '@quarelle/ui'

export function FavoriteToggle() {
  const [active, setActive] = useState(false)
  return (
    <IconButton
      label="Добавить в избранное"
      active={active}
      aria-pressed={active}
      onClick={() => setActive(value => !value)}
    >
      <Star size={16} />
    </IconButton>
  )
}
```

## Варианты

- `variant="ghost"` по умолчанию. Прозрачный фон подходит для панели инструментов.
- `variant="outline"` выделяет кнопку рамкой среди соседних действий.
- `variant="overlay"` отделяет кнопку от текста или изображения непрозрачным фоном и тенью.
- `shape="circle"` по умолчанию для строки и заголовка. В панели используйте `shape="square"` со скруглёнными углами. В стандартной теме радиус квадратной кнопки составляет 8 px, компактной — 4 px. [Правило расчёта](../rounding.md) действует и для кнопок внутри поля.
- Для удаления тега используйте `size="xs"`. Кнопка 20 px и значок 12 px задаются токенами `--qrl-comp-button-size-xs` и `--qrl-comp-button-icon-size-xs`. Оставьте для кнопки 24 × 24 px с учётом встроенных отступов. Для подробных значков выбирайте размер крупнее. См. [ADR 0300](../../decisions/0300-xs-icon-button.md).
- `size="default"` берёт размер из `--qrl-comp-button-size`, `compact` для ручек перетаскивания — из `--qrl-comp-button-size-compact`. Для обычных кнопок 32 px и кнопок ячеек 28 px размер значка задаёт `--qrl-comp-button-icon-size` (16 px). Для компактных кнопок 24 px используйте `--qrl-comp-button-icon-size-compact` (14 px, [ADR 0254](../../decisions/0254-compact-icon-size.md)). У Overlay проверьте `--qrl-comp-action-button-bg`, тень и видимость фокуса в обеих темах.

Точка и счётчик привязаны к правому верхнему углу значка. При смене формы или размера кнопки
расстояние до значка сохраняется. Если вы меняли тему, сверьте смещения с [ADR 0253](../../decisions/0253-icon-button-bubble-position.md).
`--qrl-comp-indicator-inset` задаёт сдвиг точки влево и вниз (по умолчанию 0 px),
а `--qrl-comp-indicator-count-offset` задаёт сдвиг счётчика по горизонтали и вертикали (−1 px и 2 px).

```tsx
import { Star } from 'lucide-react'

;<IconButton
  variant="overlay"
  shape="square"
  size="compact"
  label="Добавить в избранное"
  active={active}
  aria-pressed={active}
  onClick={() => setActive(value => !value)}
>
  <Star size={16} />
</IconButton>
```

## Композиция

### Активное состояние

Точка рядом со звездой показывает, что объект уже в избранном. Свяжите `active` и `aria-pressed` с одним состоянием.

```tsx
<IconButton
  label="Добавить в избранное"
  active={active}
  aria-pressed={active}
  onClick={() => setActive(value => !value)}
>
  <Star size={16} />
</IconButton>
```

### Неприменённые изменения

Метка черновика показывает, что изменения ещё не применены. Если одновременно заданы `active` и `draft`, виден индикатор активного состояния.

```tsx
import { SlidersHorizontal } from 'lucide-react'

;<IconButton
  label={hasDraft ? 'Настройки с неприменёнными изменениями' : 'Настройки'}
  draft={hasDraft}
  onClick={openSettings}
>
  <SlidersHorizontal />
</IconButton>
```

### Смена значка при включении

Когда состояние можно передать самим значком, задайте `activeIcon` и отключите точку через `indicator={false}`. При переключении доступное имя остаётся прежним.

```tsx
<IconButton
  label="Добавить в избранное"
  active={active}
  activeIcon={<Star size={16} fill="currentColor" />}
  indicator={false}
  aria-pressed={active}
  onClick={() => setActive(value => !value)}
>
  <Star size={16} />
</IconButton>
```

### Счётчик

У активной кнопки положительное значение `count` заменяет точку числом. Если на кнопке видно «99+», укажите точное число в подсказке. В доступное имя включите оба значения.

```tsx
import { Funnel } from 'lucide-react'

;<IconButton
  label={`Фильтры, активно: ${filterCount}${filterCount > 99 ? ' · 99+' : ''}`}
  tooltip={`Фильтры, активно: ${filterCount}`}
  active={filterCount > 0}
  count={filterCount}
  onClick={openFilters}
>
  <Funnel />
</IconButton>
```

### Счётчик ошибок

Для количества ошибок используйте `indicatorTone="error"`. Счётчик помогает заметить ошибки, а их причины стоит объяснить рядом с данными или в журнале.

```tsx
import { CircleAlert } from 'lucide-react'

;<IconButton
  label={`Ошибок в журнале: ${errorCount}${errorCount > 99 ? ' · 99+' : ''}`}
  tooltip={`Ошибок в журнале: ${errorCount}`}
  active={errorCount > 0}
  indicatorTone="error"
  count={errorCount}
  onClick={openLog}
>
  <CircleAlert />
</IconButton>
```

## Поведение

### Опасные действия

Для необратимых действий задайте `tone="danger"` и назовите последствие в `label`. Для подтверждения используйте текстовую кнопку с названием действия. Показывайте ожидание на кнопке подтверждения. Спиннер сохраняет обычный цвет.

У Ghost и Overlay красным становится значок, у Outline ещё и рамка. При наведении у всех трёх вариантов появляется красная подсветка. Тень Overlay остаётся нейтральной.

```tsx
import { Undo2 } from 'lucide-react'

;<IconButton
  label="Сбросить правки"
  variant="overlay"
  tone="danger"
  onClick={requestDiscard}
>
  <Undo2 />
</IconButton>
```

### Недоступное действие

Обычно клавиша Tab пропускает недоступную кнопку. `tooltipWhenDisabled` позволяет сфокусировать кнопку и прочитать подсказку. Действие остаётся недоступным, в том числе открытие меню. Свяжите объяснение с кнопкой через `aria-describedby`.

```tsx
import { Download } from 'lucide-react'

const reasonId = useId()
const reason = 'Выберите хотя бы одну строку'
const disabled = selectedCount === 0

return (
  <>
    <IconButton
      label="Выгрузить выбранные строки"
      disabled={disabled}
      tooltipWhenDisabled
      tooltip={disabled ? reason : undefined}
      aria-describedby={disabled ? reasonId : undefined}
      onClick={exportSelected}
    >
      <Download />
    </IconButton>
    {disabled && (
      <span hidden id={reasonId}>
        {reason}
      </span>
    )}
  </>
)
```

### Блокировка повторного запуска

На время запроса `pending` блокирует повторный запуск и сохраняет фокус. Кнопка сообщает о занятости через `aria-busy` и о запрете повтора через `aria-disabled`. Спиннер заменяет иконку и индикатор активности. При завершении снимите `pending`. Если запрос не удался, объясните причину и дайте повторить действие.

```tsx
import { Download } from 'lucide-react'

async function handleExport() {
  setExporting(true)
  try {
    await exportReport()
  } catch (error) {
    showError(error)
  } finally {
    setExporting(false)
  }
}

;<IconButton label="Выгрузить отчёт" pending={exporting} onClick={handleExport}>
  <Download />
</IconButton>
```

### Фоновая операция

При `aria-busy` кнопка остаётся доступной. В покое виден спиннер. При наведении или фокусе с клавиатуры возвращается иконка. Пока готовится отчёт, можно открыть панель выгрузки.

```tsx
import { Download } from 'lucide-react'

;<IconButton
  label="Открыть панель выгрузки"
  aria-busy={exporting}
  onClick={openExportPanel}
>
  <Download />
</IconButton>
```

## Доступность

Если смысл значка трудно понять без пояснений, выберите `Button` с видимой подписью.

### Доступное имя и фокус

Свойство `label` задаёт доступное имя и текст подсказки. Для дополнительного пояснения используйте `tooltip`. При фокусе с клавиатуры подсказка открывается автоматически. Enter и пробел запускают действие. Для переключателя обновляйте `aria-pressed`. Явный `aria-label` имеет приоритет при вычислении имени. Текст `tooltip` сам по себе имя не задаёт. Для выбора стороны подсказки используйте `tooltipSide`.

```tsx
<IconButton
  label="Добавить в избранное"
  tooltip="Сохранить в избранном для быстрого доступа"
  active={active}
  aria-pressed={active}
  onClick={() => setActive(value => !value)}
>
  <Star size={16} />
</IconButton>
```

### Длинное имя и подсказка

Если рядом несколько одинаковых кнопок, уточните в имени, к какому отчёту относится действие. Длинное имя переносится в подсказке. Когда имя файла нужно только для уточнения, оставьте в `label` короткую команду, покажите имя файла в `tooltip` и свяжите его с кнопкой через `aria-describedby`.

```tsx
const fileId = useId()
const label = 'Добавить отчёт в избранное'

return (
  <>
    <IconButton
      label={label}
      tooltip={label + ' — ' + fileName}
      aria-describedby={fileId}
      active={active}
      aria-pressed={active}
      onClick={() => setActive(value => !value)}
    >
      <Star size={16} />
    </IconButton>
    <span id={fileId} hidden>
      {fileName}
    </span>
  </>
)
```

## Разработка и проверка

Для закрепления колонки подключите [columnPinning](../../../libs/plugins/features/column-pinning/src/registry.ts) из `@quarelle/plugins`. Плагин добавляет действие в заголовок.

[IconButton.tsx](../../../libs/ui/icon-button/src/IconButton.tsx) объединяет Base UI Button, Tooltip,
Bubble и [useButtonStates](../../../libs/ui/button-states/src/useButtonStates.ts).
В гриде сохраняйте подмену через `useUiComponent('IconButton', …)`, как в
[ActionButton](../../../libs/grid/rendering/src/header/headerActions/ActionButton.tsx). Передавайте ref, события и ARIA-атрибуты на фокусируемый элемент.

В [UI.IconButton.stories.tsx](../../../apps/storybook-ui/stories/UI.IconButton.stories.tsx) проверьте
имя и подсказку в Playground. В Variants сравните Ghost, Outline и Overlay для обеих форм и трёх размеров. В каждой строке запустите действие и проверьте, что остальные кнопки сохраняют состояние.

В Active проверьте появление точки при переключении. В Active — icon проверьте смену контура звезды на заливку без точки. В Active — count сравните 3, 99 и 100 фильтров. В Overlay проверьте читаемость значка поверх иллюстрации. Сверьте [Docs](../../../apps/storybook-ui/stories/UI.IconButton.mdx)
и [переводы](../../../apps/storybook-ui/stories/UI.IconButton.docs.tsx).

Тесты — [базовые состояния](../../../apps/storybook-grid/stories/__tests__/visual/ui-components.test.tsx),
[фокус и формы](../../../apps/storybook-grid/stories/__tests__/visual/button-system.test.tsx),
[активность](../../../apps/storybook-grid/stories/__tests__/visual/active-state.test.tsx),
[опасные действия](../../../apps/storybook-grid/stories/__tests__/visual/danger-tone.test.tsx).
Решения — [0098](../../decisions/0098-button-system.md), [0129](../../decisions/0129-button-active-state.md),
[0206](../../decisions/0206-danger-tone.md), [0250](../../decisions/0250-unified-button-pending.md).

## API

[Свойства IconButton и значения по умолчанию](https://quarelle.github.io/ru/api/ui/variables/iconbutton/#props)
