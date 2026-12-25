import { useDocsLocale } from './DocsText'
import type { ApiSections } from '../../../tools/docs/ui-reference'
import { ReferenceTable } from '../../../tools/docs/ui-reference/ReferenceTable'
import '../../../tools/docs/ui-reference/reference.css'

export type { ApiSections }

export function DocsApi({ sections }: { sections: ApiSections }) {
  return <ReferenceTable sections={sections} locale={useDocsLocale()} />
}
