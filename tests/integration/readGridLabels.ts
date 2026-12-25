import { readMessages } from '../../tools/i18n/usage'

export function readGridLabels(files: string[]) {
  return readMessages(
    files,
    new Map([['libs/grid/labels/src/labels.ts#GridLabels', '']]),
  )
}
