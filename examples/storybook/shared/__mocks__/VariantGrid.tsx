import { Fragment, type ReactNode } from 'react'

export interface VariantRow {
  /** Подпись строки: вариант или форма; без подписей у всех строк столбца подписей нет. */
  label?: string
  cells: ReactNode[]
}

export const storyCaption = {
  fontFamily: 'var(--qrl-comp-font-family)',
  color: 'var(--qrl-comp-control-color)',
  fontSize: 'var(--qrl-comp-caption-font-size)',
  fontWeight: 'var(--qrl-comp-text-font-weight)',
  fontStyle: 'normal',
  lineHeight: 'var(--qrl-comp-text-line-height)',
  letterSpacing: 'normal',
} as const

/**
 * Общая матрица вариантов на холсте истории: подписи столбцов сверху (состояние,
 * исход), подписи строк слева (вариант, форма).
 */
export const VariantGrid = ({
  columns,
  rows,
}: {
  columns?: string[]
  rows: VariantRow[]
}) => {
  const labelled = rows.some(row => row.label !== undefined)
  const count = Math.max(columns?.length ?? 0, ...rows.map(r => r.cells.length))
  return (
    <div
      data-variant-grid=""
      style={{
        display: 'grid',
        maxWidth: '100%',
        minWidth: 0,
        overflowX: 'auto',
        padding: 8,
        margin: -8,
        gridTemplateColumns: `var(--story-variant-columns, repeat(${count + (labelled ? 1 : 0)}, auto))`,
        gap: '12px 24px',
        alignItems: 'center',
        justifyItems: 'start',
      }}
    >
      {columns && (
        <>
          {labelled && <span />}
          {columns.map(column => (
            <span key={column} style={storyCaption}>
              {column}
            </span>
          ))}
        </>
      )}
      {rows.map((row, i) => (
        <Fragment key={row.label ?? i}>
          {labelled && <span style={storyCaption}>{row.label}</span>}
          {row.cells.map((cell, j) => (
            <Fragment key={j}>{cell}</Fragment>
          ))}
        </Fragment>
      ))}
    </div>
  )
}
