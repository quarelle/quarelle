# Команда панели инструментов

Решение [ADR 0467](../decisions/0467-toolbar-button-api.md) по [ревью старого входа /ui](legacy-ui-exports.md). Из него удалены `ToolbarButton` и `ToolbarButtonProps`. В новом core уже есть `Toolbar.Button`. Сохранить внутренний адаптер штатных команд и роль `DataGrid.components.ToolbarButton`.

## Границы ответственности

- [Toolbar.Button](../../src/lib/grid/Toolbar/composition.tsx) включает одну кнопку в клавиатурную навигацию панели. При передаче `render` компонент приложения должен передать атрибуты, обработчики и ref на ту же кнопку.
- [Адаптер штатной команды](../../src/lib/grid/controls/ToolbarButton/ToolbarButton.tsx) использует тот же примитив Base UI. Он задаёт квадратную форму, передаёт подпись, иконку, состояние, счётчик и подсказку. [Порядок подмены](../../src/lib/grid/controls/components.tsx) — ToolbarButton, IconButton, встроенная кнопка. В пользовательской панели с отключённой навигацией остаётся обычный Tab.
- Для обёртки над примитивом подходит `React.ComponentProps<typeof Toolbar.Button>`. Контракт адаптера задаёт `UiRoleProps['ToolbarButton']`. Готовые команды плагинов сами подключают навигацию.

## Сравнение

[Base UI](https://base-ui.com/react/components/toolbar) объединяет кнопку и триггер через render, [Radix](https://www.radix-ui.com/primitives/docs/components/toolbar) через asChild. Оба решают задачу композиции на одном DOM-элементе. [MUI X](https://mui.com/x/react-data-grid/components/toolbar/) публично предоставляет ToolbarButton с подменой baseIconButton. [Material React Table](https://www.material-react-table.com/docs/guides/toolbar-customization) позволяет смешивать готовые команды с собственным JSX. Для Quarelle достаточно композиции и готовых команд, пока приложению не требуется отдельно создавать точную копию штатной кнопки без своей реализации.

## Проверки миграции

1. Перевести [группировку по складам](../../apps/docs/src/components/InventoryTable.tsx) и [примеры панели](../../apps/storybook-grid/stories/toolbarDemo.tsx). Сохранить доступное имя, подсказку, активный вид, aria-pressed и действие. Если требуется подмена, получить кнопку через `useUiComponent('ToolbarButton', MyIconButton)`. Обычный render сам подмену не читает.
2. Проверить одну остановку Tab, стрелки, Home и End, ввод в соседнем поле, открытие панели настроек и возврат фокуса по Escape. В DOM у команды должна остаться одна кнопка.
3. Проверить обе подмены по отдельности и вместе, счётчик, pending и обычный Tab в пользовательской панели без Toolbar. Сохранить внутренний вход для плагинов. Проверить сборку потребителя core без установки ui.
