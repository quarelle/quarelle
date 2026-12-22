# Типы подмены Question и StatusIcon

По [ADR 0471](../decisions/0471-question-status-icon-roles.md) отдельные экспорты QuestionProps и StatusIconProps из старого /ui удалены по примеру [CellIssue](../decisions/0470-cell-issue-role.md). Обе роли DataGrid.components сохранены.

| Роль из @tessera-grid/core  | Кто передаёт параметры                                                                                                                                | Что важно сохранить                                                                                           |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `UiRoleProps['Question']`   | [Подтверждение записи](../../src/lib/grid/loadError/PendingActionBanner.tsx), [журнал ошибок](../../src/lib/plugins/failureLog/FailureLogPopover.tsx) | Опасным может быть любой ответ. Учитывать danger, focusOnShow и оба обработчика.                              |
| `UiRoleProps['StatusIcon']` | [Ошибка фильтра](../../src/lib/plugins/columnFiltering/FilterFailure.tsx), [скрытая колонка](../../src/lib/grid/ViewSettings/ViewSettingsPopover.tsx) | Передать значок, использовать reason как доступное имя и текст подсказки, сохранить фокус с клавиатуры и тон. |

[MaterialQuestion](../../apps/storybook-grid/stories/demos/MaterialQuestion.tsx) и [MaterialStatusIcon](../../apps/storybook-grid/stories/demos/MaterialFilterStatus.tsx) уже используют карту ролей. Проверка архива core через TypeScript проверяет совместимость с UiComponents и DataGridProps['components']. Проверены ошибки при неверных danger и tone, отсутствии icon или reason.

[MUI X](https://mui.com/x/common-concepts/custom-components/) выводит параметры из карты слотов. [AG Grid](https://www.ag-grid.com/react-data-grid/component-tooltip/) публикует отдельный тип для пользовательской подсказки. Сравнение касается способа типизации. Для двух существующих ролей достаточно карты.

У [QuestionProps](../../src/lib/grid/controls/Question/Question.types.ts) собственные атрибуты div, title, layout, icon и параметры ответов. Расширение AlertProps больше не меняет тип роли.
