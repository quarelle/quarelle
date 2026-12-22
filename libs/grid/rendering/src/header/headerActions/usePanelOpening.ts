import {
  lazyTriggerHandlers,
  type LazyTriggerState,
} from '../../../../engine/src/actions/lazyOpening'

/** Состояние открытия панели для её кнопки. */
export interface PanelButtonState {
  pending: boolean
  /** Наведение или фокус: пора грузить содержимое. */
  onIntent: () => void
  /** Escape или уход фокуса: отменить ожидание. */
  onCancel: () => void
  /** Фокус на заглушке до загрузки модуля (ADR 0061, LZ25). */
  onFocus?: LazyTriggerState['onFocus']
}

/** Пропсы `IconButton` кнопки, открывающей панель. */
export const panelButtonProps = (state: PanelButtonState | undefined) =>
  state && {
    pending: state.pending,
    ...lazyTriggerHandlers(state),
  }
