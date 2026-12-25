# 0467. Композиция команд через Toolbar.Button

- **Слой:** L4, тулбар грида. Контейнер задаёт композицию и предоставляет кнопку для команд разных плагинов.

Статус — принято. Уточняет [0441](../handbook/layout-sizing-and-pinning.md) и [0465](0465-grid-component-adapters.md).

По итогам [сравнения с Base UI, Radix и MUI X](../research/toolbar-button-api.md) из старого /ui удалены ToolbarButton и ToolbarButtonProps. Новых экспортов нет. Команды приложения внутри панели используют Toolbar.Button из @tessera-grid/core. Для собственного оформления передайте render и перенесите атрибуты, обработчики и ref на единственную кнопку. Иконка передаётся дочерним элементом. Тип обёртки можно получить через React.ComponentProps<typeof Toolbar.Button>.

Штатные команды сохраняют внутренний адаптер и подмену через components.ToolbarButton с резервом components.IconButton. Приложение может явно выбрать ту же роль через useUiComponent. Контракт подмены задаёт UiRoleProps['ToolbarButton']. Вне панели приложение использует обычную кнопку.
