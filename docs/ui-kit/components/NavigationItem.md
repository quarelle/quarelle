# NavigationItem

## Использование

NavigationItem показывает текущее значение настройки и открывает раздел, где его можно изменить.

```tsx
import { useState } from 'react'
import { NavigationItem } from '@quarelle/ui'

function LanguageSection() {
  const [inside, setInside] = useState(false)
  return (
    <NavigationItem
      title={inside ? 'Назад к настройкам' : 'Язык'}
      value={inside ? undefined : 'Русский'}
      direction={inside ? 'back' : 'forward'}
      onAction={() => setInside(current => !current)}
    />
  )
}
```

## Варианты

Нажмите на строку со стрелкой, чтобы перейти в раздел и вернуться назад. Недоступный переход сохраняет фокус с клавиатуры. Чтобы прочитать сокращённое значение, перейдите к строке клавишей Tab, наведите указатель или удерживайте значение полсекунды. В статичной строке Tab останавливается только на обрезанном значении.

```tsx
<>
  <NavigationItem
    title="Язык"
    value="Русский"
    disabled
    onAction={openLanguages}
  />
  <NavigationItem title="Язык" value="Русский" />
  <NavigationItem
    title="Язык"
    value="Английский (Великобритания)"
    onAction={openLanguages}
  />
</>
```

За смену уровня, загрузку раздела и восстановление фокуса после замены содержимого отвечает панель. Для строки с несколькими независимыми кнопками используйте [ListItem](ListItem.md), для команд меню — [Menu](Menu.md).

[Истории](../../../apps/storybook-ui/stories/UI.NavigationItem.stories.tsx) · [Решение](../../decisions/0328-navigation-item.md) · [Проверки](../../../apps/storybook-ui/stories/__tests__/visual/navigation-item.test.tsx)

## Поведение

### Длинный заголовок

Название раздела переносится на следующую строку. Короткое текущее значение и стрелка остаются рядом с названием.

```tsx
<NavigationItem
  title="Язык уведомлений по электронной почте"
  value="Русский"
  onAction={openLanguages}
/>
```

## API

[Свойства NavigationItem и значения по умолчанию](https://quarelle.github.io/ru/api/ui/functions/navigationitem/#props)
