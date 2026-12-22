# 0470. Типы подмены CellIssue через UiRoleProps

- **Слой:** L1 и L4, DataGrid и Grid UI. Грид определяет контракт замены представлений и границы публичного API.

Статус — принято. Уточняет [0243](0243-design-system-components.md) и [0465](0465-grid-component-adapters.md).

По итогам [сравнения с MUI X и AG Grid](../research/cell-issue-api.md) из старого входа /ui удалены CellIssueProps, CellIssueAction и CellIssueDetail. У роли DataGrid.components.CellIssue сохраняются все параметры. Приложение получает их через UiRoleProps['CellIssue'] из @tessera-grid/core. Типы элементов необязательных массивов actions и details выводятся при обходе. Отдельные имена остаются в модуле реализации.

Проверка архива core компилирует адаптер без ui и plugins. Она проверяет обязательный обработчик действия и строковое значение подробности. Контракт охватывает сообщение без действий, отказ сохранения с командами и черновик с прежним и новым значениями.
