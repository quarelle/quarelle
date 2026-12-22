import type { IconComponent } from '../../../runtime/icons/src/iconComponent'

/** A grid icon key or a plugin-owned default that DataGrid.icons can override by key. */
export type IconReference = string | { key: string; fallback: IconComponent }
