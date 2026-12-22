/**
 * Отметка проблемы ячейки (ADR 0177, §5): красный треугольник в правом верхнем углу — отказ
 * сохранения значения или ошибка данных. Рисует его ячейка, а не её кнопки, поэтому он один
 * и тот же для любого содержимого. Наведение — подсказка с причиной, только чтение; нажатие,
 * касание или Enter — поповер с причиной и действиями.
 */
import { useId, useRef, useState } from 'react'

import { preloadable } from '../../../../../runtime/react/src/preloadable'
import type { CellIssueProps } from './CellIssue.types'
import { useUiComponent } from '../components'
import { RowHintContext, useGroupHint } from '../../tooltip/rowHint'
import { Tooltip } from '../../../../../ui/tooltip/src'

import hidden from '../../../../../ui/styles/src/visuallyHidden.module.css'
import styles from './CellIssue.module.css'

// Поповер — отдельный чанк по первому нажатию: Base UI-попап тянет позиционирование, а
// треугольников в теле много (ADR 0061).
const CellIssuePopup = preloadable(() =>
  import('./CellIssuePopup').then(module => module.default),
)

const BuiltinCellIssue = ({
  reason,
  label,
  title = label,
  details,
  actions = [],
  tone = 'error',
}: CellIssueProps) => {
  const [open, setOpen] = useState(false)
  // Поповер остаётся смонтированным после первого открытия: закрытие доигрывает уход.
  const [mounted, setMounted] = useState(false)
  const { hint } = useGroupHint('cell', open)
  const reasonId = useId()
  const button = useRef<HTMLButtonElement>(null)
  return (
    <>
      <RowHintContext.Provider value={hint}>
        <Tooltip
          interactive={hint?.interactive ?? false}
          side={hint?.side}
          title={reason}
          disabled={open}
        >
          <button
            ref={button}
            type="button"
            className={styles.issue}
            aria-label={label}
            aria-describedby={reasonId}
            aria-haspopup="dialog"
            aria-expanded={open}
            data-cell-issue={tone === 'error' ? '' : undefined}
            data-cell-draft={tone === 'draft' ? '' : undefined}
            data-tone={tone}
            onClick={() => {
              setMounted(true)
              setOpen(true)
            }}
          >
            <span className={styles.mark} aria-hidden />
            <span
              id={reasonId}
              className={hidden['visually-hidden']}
              data-visually-hidden=""
            >
              {reason}
            </span>
          </button>
        </Tooltip>
      </RowHintContext.Provider>
      {mounted && (
        <CellIssuePopup.Component
          fallback={null}
          open={open}
          anchor={button}
          title={title}
          reason={reason}
          details={details}
          actions={actions}
          tone={tone}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}

export function CellIssue(props: CellIssueProps) {
  const Issue = useUiComponent('CellIssue', BuiltinCellIssue)
  // eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип роли задаёт экземпляр таблицы.
  return <Issue {...props} />
}
