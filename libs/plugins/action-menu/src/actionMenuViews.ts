import type {
  MenuViewProvider,
  MenuViews,
} from '../../../grid/engine/src/actions/headerActions/menuViewContract'
import { preloadable } from '../../../runtime/react/src/preloadable'

// Один чанк и отдельное состояние загрузки у каждого вида триггера (ADR 0061).
const loadMenus = () => import('./ActionMenus')

const createViews = (): MenuViews => ({
  collapsed: preloadable(() => loadMenus().then(m => m.ActionMenu)),
  inline: preloadable(() => loadMenus().then(m => m.ActionInlineMenu)),
})

// Даже обёртки создаём только при первом рендере триггера.
let views: MenuViews | undefined
export const actionMenuViews: MenuViewProvider = () => (views ??= createViews())
