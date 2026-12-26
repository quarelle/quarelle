/** Grid theme: from an ancestor with `.dark`, always light, or always dark. */
export type ColorMode = 'auto' | 'light' | 'dark'

/** Increased contrast: by system setting, always, or never. */
export type ContrastMode = 'auto' | 'more' | 'standard'

/** Internal name for the stable .data-grid-theme CSS selector. */
export const DATA_GRID_THEME_CLASS = 'data-grid-theme'
