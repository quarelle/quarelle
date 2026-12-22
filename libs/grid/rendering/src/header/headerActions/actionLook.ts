/**
 * Вид инлайн-кнопки действия: включено, есть неприменённое (ADR 0178, §3) и подписи. С
 * черновиком подписи говорят, что изменение не применено; включённое главнее в бабле.
 */
import type { GridLabels } from '../../../../engine/src/localization'
import type { SlotAction } from '../../../../engine/src/actions/headerActions'
import { menuActionLabel } from '../../../../engine/src/actions/actions'

export const alwaysShown = (action: SlotAction, context: unknown) =>
  action.revealOnHover === undefined
    ? action.shown?.(context) === true
    : !action.revealOnHover

export const actionLook = (
  action: SlotAction,
  context: any,
  labels: GridLabels,
) => {
  const active = action.active?.(context)
  const draft = action.draft?.(context) === true
  const named = (name: string) =>
    !draft
      ? name
      : active
        ? labels.actionActiveDraft(name)
        : labels.actionDraft(name)
  const plain = menuActionLabel(action, context, labels)
  return {
    active,
    draft,
    /** Кнопка видна без наведения. */
    shown: !!active || draft || alwaysShown(action, context),
    label: named(plain),
    ariaLabel: named(action.ariaLabel?.(context, labels) ?? plain),
  }
}
