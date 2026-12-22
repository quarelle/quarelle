# 0471. Независимые контракты ролей Question и StatusIcon

- **Слой:** L1 и L4, DataGrid и Grid UI. Грид определяет контракт замены представлений и границы публичного API.

Статус — принято. Уточняет [0243](0243-design-system-components.md) и [0465](0465-grid-component-adapters.md).

По итогам [аудита](../research/question-status-icon-api.md) из старого входа /ui удалены QuestionProps и StatusIconProps. Как и для [CellIssue](0470-cell-issue-role.md), приложения получают параметры через UiRoleProps из @tessera-grid/core. Обе подмены сохраняются.

Question определяет собственный контракт. Он сохраняет атрибуты div без children, обязательный текст title, необязательные icon и layout, подписи и обработчики ответов, danger и focusOnShow. Встроенный компонент использует Alert для отрисовки. Расширение Alert не должно расширять параметры роли.

Проверка архива core компилирует оба адаптера, проверяет доступные свойства и ошибки типизации. Для Question проверяются оба варианта опасного ответа, для StatusIcon — обязательные reason и icon и допустимые тона.
