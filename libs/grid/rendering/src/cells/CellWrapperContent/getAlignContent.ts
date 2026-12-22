import { CellWrapperContentProps } from './CellWrapperContent'

export interface GetAlignContentParams {
  isServiceColumn: boolean
  /** Колонка зоны действий строки: `fill` записи `ServiceColumn` (ADR 0165). */
  isFillColumn: boolean
}

export const getAlignContent = ({
  isServiceColumn,
  isFillColumn,
}: GetAlignContentParams): CellWrapperContentProps['flex'] => {
  if (isServiceColumn && !isFillColumn) {
    return 'center'
  }

  if (isFillColumn) {
    return 'end'
  }

  return undefined
}
