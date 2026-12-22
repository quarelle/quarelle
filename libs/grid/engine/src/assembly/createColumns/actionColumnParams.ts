export const COLUMN_ACTIONS_PREFIX = 'actionColumn'

/** Кнопка грида темы по умолчанию — `--qrl-comp-grid-button-size` (ADR 0135). */
export const ACTION_BUTTON_DEFAULT_SIZE = 28

export const GRID_BUTTON_SIZE_VAR = '--qrl-comp-grid-button-size'

export const ACTION_COLUMN_CONTENT_PADDING = 4

/** Width of a control column with the default theme; the grid measures a custom theme. */
export const COLUMN_ACTIONS_SIZE =
  ACTION_BUTTON_DEFAULT_SIZE + ACTION_COLUMN_CONTENT_PADDING * 2

/** Ширина колонки контрола по размеру кнопки грида из темы. */
export const controlColumnSize = (buttonSize: number) =>
  buttonSize + ACTION_COLUMN_CONTENT_PADDING * 2

/** Builds a stable id for a built-in service column. */
export const getActionColumnId = (columnId: string) =>
  `${COLUMN_ACTIONS_PREFIX}__${columnId}`
