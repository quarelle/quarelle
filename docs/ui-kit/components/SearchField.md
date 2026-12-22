# SearchField

## Использование

SearchField позволяет искать при вводе или запускать поиск по Enter.

Для поиска по списку городов задайте доступное имя и выберите момент запуска. У поля нет видимой подписи. Заполнитель показывает пример запроса. Для выбора из выпадающего списка используйте [Combobox](Combobox.md), для редактирования значения с подтверждением — [TextField](TextField.md).

```tsx
import { SearchField } from '@quarelle/ui'

function CitySearch({ find }: { find: (query: string) => void }) {
  return (
    <SearchField label="Поиск города" placeholder="Город" onSearch={find} />
  )
}
```

## Поведение

- Для фильтрации при вводе используйте `onValueChange`. Крестик, Escape и удаление последнего символа передают пустую строку. Передавайте обновлённый запрос обратно, если задали `value`.
- Для запуска по Enter передайте `onSearch`. Он получает строку целиком, в том числе пустую. Очистка и уход из поля не повторяют поиск.
- Для отправки через [Form](Form.md) задайте `name` и обрабатывайте submit формы без `onSearch`. Сброс возвращает `defaultValue`. Управляемое значение сбрасывает владелец.
- Откладывайте только сетевой запрос. При очистке отмените предыдущую операцию или отбросьте устаревший ответ. Показывайте загрузку и ошибку у результатов. Для быстрого поиска в таблице используйте QuickSearch из @quarelle/plugins.

## Состояния

Лупу можно скрыть через `showIcon={false}`. У пустой строки, readOnly и disabled нет кнопки очистки.

## Доступность

`label` задаёт имя нативного поля поиска. Через ref можно сфокусировать input. После очистки фокус остаётся в поле. Escape в пустом поле доступен панели. При подборе символов через IME Enter и Escape обслуживают ввод. Имя очистки берётся из messages.clearSearch.

## API

`SearchFieldProps` экспортируется из @quarelle/ui. Обязателен `label`. Запрос задают через `value` или `defaultValue`. Дополнительно доступны `onValueChange`, `onSearch`, `name`, `placeholder`, `lang`, `showIcon`, `readOnly` и `disabled`.

[SearchFieldProps](../../../libs/ui/search-field/src/SearchField.tsx) · [Истории](../../../apps/storybook-ui/stories/UI.SearchField.stories.tsx) · [Docs](../../../apps/storybook-ui/stories/UI.SearchField.mdx) · [ADR 0481](../../decisions/0481-public-search-field.md)
