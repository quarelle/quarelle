import { menuActionLabel } from '../actions'
import type { GridLabels } from '../../localization'
import { readSyncDisabled } from './actionStatus'
import type { HeaderMenuItem, MenuAction } from './types'

/**
 * Пункты подгруппы одного действия для меню: либо разворот `menuItems`, либо одна
 * строка из полей дескриптора. Чистая: поля уже вычислены с учётом `ctx`/`labels`.
 */
export const resolveMenuItems = (
  action: MenuAction,
  context: unknown,
  labels: GridLabels,
): HeaderMenuItem[] => {
  if (action.menuItems) {
    return action.menuItems(context, labels)
  }

  return [
    {
      id: action.id,
      label: menuActionLabel(action, context, labels),
      icon: action.icon(context),
      onSelect: () => action.onSelect(context),
      disabled: readSyncDisabled(action, context) !== false,
      active: action.active?.(context) ?? false,
    },
  ]
}

/** Подгруппа меню для правила разделителей: сколько пунктов и есть ли подпись. */
export interface MenuGroupShape {
  items: number
  labeled: boolean
}

/**
 * Разделитель перед подгруппой (ADR 0024): только если она или предыдущая составная —
 * несколько пунктов или подпись. Подряд идущие одиночные действия — один список.
 */
export const menuDividers = (groups: MenuGroupShape[]): boolean[] => {
  const compound = (group: MenuGroupShape) => group.items > 1 || group.labeled
  return groups.map(
    (group, index) =>
      index > 0 && (compound(group) || compound(groups[index - 1]!)),
  )
}

/** Подгруппы меню действий: пункты, подпись и разделитель перед каждой. */
export const menuGroups = <A extends MenuAction>(
  actions: A[],
  context: unknown,
  labels: GridLabels,
) => {
  const groups = actions.map(action => ({
    action,
    items: resolveMenuItems(action, context, labels),
    groupLabel: action.menuGroupLabel?.(labels),
  }))
  const divided = menuDividers(
    groups.map(group => ({
      items: group.items.length,
      labeled: !!group.groupLabel,
    })),
  )
  return groups.map((group, index) => ({ ...group, divided: divided[index]! }))
}
