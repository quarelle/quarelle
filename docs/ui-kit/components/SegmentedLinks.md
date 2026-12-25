# SegmentedLinks

## Использование

Сегментированные ссылки позволяют переходить между связанными страницами и показывают текущее положение в разделе.

```tsx
import { SegmentedLinks } from '@quarelle/ui'

const pages = [
  { href: '/reports/', label: 'Обзор' },
  { href: '/reports/orders/', label: 'Заказы' },
  { href: '/reports/stock/', label: 'Склад' },
]

export function ReportNavigation({ path }: { path: string }) {
  return (
    <SegmentedLinks aria-label="Отчёты" currentHref={path} options={pages} />
  )
}
```

## Варианты

Выделение может обозначать текущую страницу или целый раздел. Для изменения настройки без перехода на другую страницу используйте `Segments`.

```tsx
<SegmentedLinks
  aria-label="Отчёты"
  options={pages}
  currentHref={sectionHref ?? path}
  aria-current={sectionHref ? 'location' : 'page'}
/>
```

## Поведение

### Текущий раздел

Для текущей страницы используйте `aria-current="page"`. Если открыта вложенная страница, можно выделить родительский раздел. Для этого передайте его адрес в `currentHref` и задайте `aria-current="location"`.

```tsx
<SegmentedLinks
  aria-label="Отчёты"
  aria-current="location"
  currentHref="/reports/orders/"
  options={pages}
/>
```

### Нет текущей ссылки

Если `currentHref` не совпадает с адресом ни одной ссылки, выделения нет. Это позволяет сохранить навигацию на странице, у которой нет собственного пункта в группе.

```tsx
<SegmentedLinks
  aria-label="Отчёты"
  currentHref="/reports/search/"
  options={pages}
/>
```

### Если подпись не помещается

Ширину каждого сегмента задаёт самая длинная подпись. Оставляйте место для полных названий страниц на всех языках. Если ширина ограничена, наведите указатель на сокращённую ссылку или перейдите к ней клавишей Tab, чтобы прочитать название целиком. Ссылки должны различаться без подсказки. Для длинных названий используйте список ссылок с переносом текста.

```tsx
<div style={{ maxWidth: 240 }}>
  <SegmentedLinks
    aria-label="Отчёты"
    currentHref={path}
    options={[
      { href: '/reports/', label: 'Отчёт за июнь' },
      { href: '/reports/orders/', label: 'Заказы за июнь' },
      { href: '/reports/stock/', label: 'Остатки на 30 июня' },
    ]}
  />
</div>
```

## Доступность

### Фокус и переход

Tab и Shift+Tab перемещают фокус между ссылками. Текущая страница остаётся выделенной, пока пользователь не откроет другую ссылку клавишей Enter.

```tsx
<ReportNavigation path="/reports/" />
```

## Контракт и оформление

- Группа создаёт область навигации с именем из `aria-label`. У каждой ссылки свой уникальный `href` и понятная подпись `label`.
- Приложение передаёт `currentHref` после перехода. Адрес должен точно совпадать с одним из `href`, включая завершающую косую черту. По умолчанию текущая ссылка получает `aria-current="page"`.
- При интеграции с маршрутизатором перехватывайте в `onClick` только обычный переход. Сохраните открытие в новой вкладке и работу контекстного меню.
- Tab и Shift+Tab перемещают фокус между ссылками. Рамка текущего пункта движется при смене адреса. При уменьшенном движении она перемещается сразу. Оформление общее с [Segments](Segments.md).

## Реализация и проверки

[Компонент](../../../libs/ui/segments/src/SegmentedLinks.tsx) · [Истории](../../../apps/storybook-ui/stories/UI.SegmentedLinks.stories.tsx) · [Проверки](../../../apps/storybook-ui/stories/__tests__/visual/segments.test.tsx) · [ADR 0074](../../decisions/0074-segments-and-export-panel-sections.md)

## API

[Свойства SegmentedLinks и значения по умолчанию](https://quarelle.github.io/ru/api/ui/functions/segmentedlinks/#props)
