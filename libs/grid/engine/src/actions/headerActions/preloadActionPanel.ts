import type { SlotAction } from './types'

const noop = () => {}

/** Начинает загрузку содержимого панели действия; ошибку загрузки глотает. */
export const preloadActionPanel = (action: SlotAction, ctx: unknown) => {
  void action.preload?.(ctx).catch(noop)
}
