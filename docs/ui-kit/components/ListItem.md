# ListItem

## Использование

ListItem объединяет заголовок, описание и действия одной записи списка.

```tsx
import { ListItem } from '@quarelle/ui'

;<ListItem title="План проекта">Обновлён сегодня</ListItem>
```

## Варианты

Для чтения достаточно заголовка и описания. Если запись можно открыть, задайте основное действие. Для других команд добавьте отдельные кнопки. Передавайте декоративную иконку в `start`, метаданные в `end`. Все интерактивные элементы размещайте в `actions`.

```tsx
<ListItem
  start={<FileText size={16} />}
  title="План проекта"
  end={<time>14:30</time>}
  onAction={openDocument}
>
  Обновлён сегодня
</ListItem>
```

## Поведение

### Длинный заголовок

Оставьте место для времени и кнопки действия. Нажатие на любую строку заголовка открывает запись.

```tsx
<ListItem
  title="План запуска новой версии приложения"
  end={<time>14:30</time>}
  actions={favoriteButton}
  onAction={openDocument}
/>
```

### Независимые действия

Дополнительная кнопка работает независимо от основной. Нажмите на звезду, чтобы добавить документ в избранное, не открывая его. Tab переводит фокус между кнопками, Enter и пробел активируют текущую кнопку. Пока приложение сохраняет изменение, ожидание может показать сама кнопка в `actions`.

```tsx
import { IconButton, ListItem } from '@quarelle/ui'
import { Star } from 'lucide-react'

;<ListItem
  title="План проекта"
  onAction={openDocument}
  actions={
    <IconButton
      size="compact"
      shape="square"
      label="Избранное"
      aria-pressed={favorite}
      onClick={() => setFavorite(value => !value)}
    >
      <Star fill={favorite ? 'currentColor' : 'none'} />
    </IconButton>
  }
>
  Обновлён сегодня
</ListItem>
```

## Подмена в DataGrid

Настройки представления, журнал ошибок и черновики используют роль `components.ListItem`. Для адаптера используйте `UiRoleProps['ListItem']` из `@quarelle/core`. Помимо основных свойств адаптер получает `startHint`, `error` и `fit`. Сохраните порядок фокуса и независимые кнопки действий. Если у записи есть переход, показывайте `startHint` при фокусе на её тексте, а не на кнопках действий.

## API

[Свойства ListItem и значения по умолчанию](https://quarelle.github.io/ru/api/ui/functions/listitem/#props)

[Истории](../../../apps/storybook-ui/stories/UI.ListItem.stories.tsx) · [Типы ListItemProps](../../../libs/ui/list-item/src/ListItem.tsx) · [Решение о подмене записи в гриде](../../handbook/lists-and-selection.md)
