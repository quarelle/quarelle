// ADR 0311 R9. The virtual window and the grid's single-select editor share the same stride.
export const rowHeight = 32
export const rowGap = 2
export const rowStep = rowHeight + rowGap
export const windowHeight = 8 * rowStep - rowGap
