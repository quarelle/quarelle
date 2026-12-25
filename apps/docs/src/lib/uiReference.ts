import { sectionsForExport } from '../../../../tools/docs/ui-reference'

export function pageSections(entry: { id: string; data: { title: string } }) {
  return /^(ru\/)?api\/ui\/(functions|variables)\//.test(entry.id)
    ? sectionsForExport(entry.data.title)
    : undefined
}
