import { useEffect, useRef } from 'react'
import type {
  HighlightHandle,
  HighlightOptions,
  HighlightTarget,
} from '@quarelle/core'

export interface Problem {
  rowId: string
  columnId: string
  text: string
}

interface ProblemTable {
  highlight: (
    target: HighlightTarget,
    options?: HighlightOptions,
  ) => HighlightHandle
  clearHighlights: (key?: string) => void
}

interface ProblemMarksProps {
  table: ProblemTable
  /** Pass the same array until the check runs again. */
  problems: Problem[]
}

export function ProblemMarks({ table, problems }: ProblemMarksProps) {
  const next = useRef(0)

  useEffect(() => {
    next.current = 0
    for (const { rowId, columnId } of problems) {
      table.highlight(
        { cell: [rowId, columnId] },
        { key: 'problems', tone: 'danger' },
      )
    }
    return () => table.clearHighlights('problems')
  }, [problems, table])

  const showNext = () => {
    const problem = problems[next.current % problems.length]
    if (!problem) return
    next.current += 1
    table.highlight(
      { cell: [problem.rowId, problem.columnId] },
      { key: 'problems', tone: 'danger', label: problem.text, reveal: true },
    )
  }

  return (
    <button type="button" disabled={!problems.length} onClick={showNext}>
      Next problem ({problems.length})
    </button>
  )
}
