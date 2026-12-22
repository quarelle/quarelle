# Вспомогательные типы адаптеров

По [ADR 0472](../decisions/0472-private-adapter-types.md) три реэкспорта из старого входа /ui удалены. [Внутренние определения](../../src/lib/ui/roleTypes.ts) сохранены. Для приложений доступны UiComponents и UiRoleProps из @tessera-grid/core.

| Имя                | Как заменить                                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| UiAdapterProps     | Для forwardRef передать тип узла и параметры роли. Когда ref приходит как свойство, при необходимости сузить его до типа узла. |
| UiRoleComponent    | Проверить объект через satisfies UiComponents. Для одной реализации использовать NonNullable по ключу роли.                    |
| UiSkeletonGeometry | Обычно достаточно указать skeleton на адаптере. Тип отдельного объекта получить у роли, которая поддерживает скелет.           |

```tsx
import type { Ref } from 'react'
import type { UiComponents, UiRoleProps } from '@tessera-grid/core'

type Props = UiRoleProps['Checkbox']
type Adapter = NonNullable<UiComponents['Checkbox']>
type Geometry = NonNullable<Adapter['skeleton']>
type InputProps = Omit<Props, 'ref'> & { ref?: Ref<HTMLInputElement> }
```

Для совместимости с React 18 и 19 подходит `forwardRef<HTMLInputElement, Props>`. Сигнатура проверена с установленными в рабочей области типами React. При передаче ref как свойства в React 19 достаточно InputProps для этой роли. Непосредственная передача ref из Props в input не компилируется, поскольку роль допускает HTMLElement. Для объединений типов простой Omit не является общей заменой распределительного UiAdapterProps.

## Поддержка skeleton

По [ADR 0473](../decisions/0473-skeleton-roles-and-pinned-rows.md) геометрия описана только для Checkbox и IconButton. Проверка на архиве core фиксирует точный набор ролей и повторное использование кнопки с геометрией в ToolbarButton. См. [аудит](grid-skeleton-usage.md).

## Сравнение

[MUI X](https://mui.com/x/common-concepts/custom-components/) получает параметры по ключу слота, [AG Grid](https://www.ag-grid.com/react-data-grid/component-cell-renderer/) публикует типы конкретного расширения. Сравнение касается типизации подмен. Правила геометрии зависят от того, где наша таблица рисует заглушки. [React](https://react.dev/reference/react/forwardRef) с версии 19 разрешает передавать ref как свойство.
