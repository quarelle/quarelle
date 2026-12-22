# 0441. Ручная композиция тулбара

- **Статус:** Принято. Имена пропсов уточняет [ADR 0476](0476-grid-panel-props.md).
- **Слой:** L1, L3, L4. Дополняет ADR 0035, 0205, 0215 и 0243.

[MUI X](https://mui.com/x/react-data-grid/components/toolbar/) даёт приложениям
готовые компоненты команд. В [DevExtreme](https://js.devexpress.com/react/documentation/apireference/ui_components/dxdatagrid/configuration/toolbar/items/)
состав задают имена доступных элементов. Для React выбираем именованные экспорты
и порядок JSX. Готовые элементы читают регистрацию плагина текущей таблицы.

По умолчанию сохраняется автоматическая сборка. Проп `toolbar` у DataGrid
заменяет содержимое панели целиком и получает table. Приложение возвращает
Toolbar из core. Его Group, Separator, Button, Input и Link используют
[Base UI](https://base-ui.com/react/components/toolbar) за собственным контрактом.
Home и End внутри поля остаются у поля. Одна панель образует одну остановку Tab.
enableToolbar: false выключает оба режима.

В plugins доступны QuickSearch, ExportButton, UndoButton, RedoButton,
HistoryButton, UnsavedChangesButton и FailureLogButton. В core доступна
ViewSettingsButton. Зависимость ручного размещения от слота отменена в [ADR 0442](0442-panel-controls.md).
Обработчики, подмены, локализация и граница ошибок остаются у владельца.
В ручном режиме навигация открывает только смонтированные настройки.
При активном запросе и отсутствии поля доступна очистка через настройки.
