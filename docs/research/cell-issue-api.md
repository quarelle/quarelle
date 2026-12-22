# Типы подмены CellIssue

По [ADR 0470](../decisions/0470-cell-issue-role.md) три отдельных экспорта удалены из старого входа /ui. Сохранены роль `DataGrid.components.CellIssue` и её параметры в `UiRoleProps` из `@tessera-grid/core` согласно [ADR 0465](../decisions/0465-grid-component-adapters.md).

## Кто передаёт данные

- [Ошибка ячейки](../../src/lib/plugins/cellErrors/CellErrorMark.tsx) передаёт подпись и причину. Действия и подробности необязательны.
- [Ошибка сохранения](../../src/lib/grid/CellFailureMark.tsx) передаёт заголовок, сброс и, если доступен, повтор.
- [Черновик](../../src/lib/plugins/cellEditing/CellDraftMark.tsx) передаёт прежнее и новое значения, тон draft и команду отката.

Действия и подробности приходят из грида в адаптер. [Пример Material UI](../../apps/storybook-grid/stories/demos/MaterialCellIssue.tsx) уже типизирует параметры через роль. Внутри map типы элементов выводятся автоматически. Для выделенных функций можно использовать локальные имена.

```ts
import type { UiRoleProps } from '@tessera-grid/core'

type Props = UiRoleProps['CellIssue']
type Action = NonNullable<Props['actions']>[number]
type Detail = NonNullable<Props['details']>[number]
```

## Сравнение и проверка

[MUI X](https://mui.com/x/common-concepts/custom-components/) получает параметры по ключу слота через PropsFromSlot. [AG Grid](https://www.ag-grid.com/react-data-grid/component-cell-renderer/) публикует отдельный CustomCellRendererProps для отрисовки произвольной ячейки. Сравнение относится к способу типизации. Здесь заменяется только индикатор с подробностями, а карта ролей уже содержит его контракт.

Проверка TypeScript на собранном core подтвердила совместимость адаптера с UiComponents и отклонение действия без onSelect и детали с числовым value. Проверка архива охватывает все три сценария и обе ошибки типизации. История Grid UI получает тип команд из карты ролей. Удаление имён ломает прямые импорты типов из /ui. На JavaScript и размер браузерной сборки оно не влияет.
