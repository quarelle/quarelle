import { fn } from 'storybook/test'

// Общие аргументы и контролы историй производных кнопок кита (ADR 0128, DB4).

export const DERIVED_BUTTON_ARGS = {
  disabled: false,
  tooltipWhenDisabled: false,
  pending: false,
  onClick: fn(),
}

export const DERIVED_BUTTON_ARG_TYPES = {
  tooltipWhenDisabled: { if: { arg: 'disabled' } },
  'data-testid': { table: { disable: true } },
}

/** Контролы `Playground` производной кнопки: занятость и выключенная (ADR 0117, SN30). */
export const DERIVED_BUTTON_CONTROLS = [
  'pending',
  'disabled',
  'tooltipWhenDisabled',
]

/** Включённое состояние (ADR 0129): число и бабл — только у включённой кнопки. */
export const ACTIVE_ARGS = { active: false, count: 0, indicator: true }

export const ACTIVE_ARG_TYPES = {
  count: {
    control: { type: 'number' as const, min: 0 },
    if: { arg: 'active' },
  },
  indicator: { if: { arg: 'active' } },
}

/** Выключенная видна без наведения и показывает тултип. */
export const DISABLED_ARGS = {
  disabled: true,
  tooltipWhenDisabled: true,
}
