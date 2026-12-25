# Skeleton

## Использование

Skeleton занимает место содержимого во время первой загрузки, чтобы соседние элементы не сдвигались при появлении данных.

```tsx
import { Skeleton } from '@quarelle/ui'

;<Skeleton />
```

Без размеров полоска занимает всю ширину контейнера. Её высоту задаёт `--qrl-comp-skeleton-text-height` (14 px в стандартной теме).

## Варианты

Повторите силуэт будущего элемента. Для строки текста подойдёт скруглённая полоска, для изображения с прямыми углами — прямоугольник, для круглого аватара — круг. Если на экране много движущихся элементов, волну можно отключить.

```tsx
<>
  <Skeleton width={92} height={32} />
  <Skeleton shape="rectangle" width={92} height={32} />
  <Skeleton shape="circle" width={32} animation={false} />
</>
```

Диаметр круга определяется шириной. Если ширина не указана, используется высота, затем высота текстовой полоски. Стандартное скругление rounded задаёт `--qrl-comp-skeleton-radius`.

## Поведение

### Замена заглушки содержимым

Сохраните размеры аватара и высоту строк в обоих состояниях. Отметьте загрузку на общем контейнере с помощью aria-busy. Отдельные фигуры скрыты от скринридера.

```tsx
import { Skeleton } from '@quarelle/ui'

type Profile = { initials: string; name: string; position: string }

function ProfileRow({ profile }: { profile?: Profile }) {
  const line = { display: 'flex', alignItems: 'center', height: 20 }

  return (
    <div aria-busy={!profile} style={{ display: 'flex', gap: 12 }}>
      {profile ? (
        <span
          aria-hidden
          style={{
            width: 40,
            height: 40,
            display: 'grid',
            placeItems: 'center',
          }}
        >
          {profile.initials}
        </span>
      ) : (
        <Skeleton shape="circle" width={40} />
      )}
      <div>
        <div style={line}>
          {profile ? profile.name : <Skeleton width={64} />}
        </div>
        <div style={line}>
          {profile ? profile.position : <Skeleton width={152} />}
        </div>
      </div>
    </div>
  )
}
```

Для списка вариантов используйте [ListBoxSkeleton](ListBox.md). При сохранении действия состояние ожидания показывает [Button](Button.md). Приложение управляет запросом и сменой содержимого.

[Истории](../../../apps/storybook-ui/stories/UI.Skeleton.stories.tsx) · [Решение](../../handbook/principles-and-tokens.md) · [Проверки](../../../tools/storybook/stories/__tests__/visual/skeleton-ui.test.tsx)

## API

[Свойства Skeleton и значения по умолчанию](https://quarelle.github.io/ru/api/ui/variables/skeleton/#props)
