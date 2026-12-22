import type { GridLabels } from '../../../../grid/engine/src/localization'
import type { ExportViewFeature } from '../../data-export-model/src/settings'
import { dataExportLabels } from './labels'

/**
 * Подпись значения оси «Строки»; `view` называет то, что учитывается (EX10).
 * `loaded` — в `data` только загруженная часть строк сервера (ADR 0081, IS14).
 */
export const rowLabel = (
  labels: GridLabels,
  value: string,
  viewBy: ExportViewFeature[],
  loaded?: number,
): string => {
  switch (value) {
    case 'all':
      return loaded === undefined
        ? dataExportLabels(labels).exportAll
        : dataExportLabels(labels).exportLoaded(loaded)
    case 'view':
      // Серверная модель без сортировки и фильтров: `view` — весь список (ADR 0190).
      if (viewBy.length === 0) return dataExportLabels(labels).exportAll
      return dataExportLabels(labels).exportView(
        viewBy.map(feature =>
          feature === 'sorting'
            ? dataExportLabels(labels).exportViewSorting
            : dataExportLabels(labels).exportViewFiltering,
        ),
      )
    case 'page':
      return dataExportLabels(labels).exportPage
    case 'selected':
      return dataExportLabels(labels).exportSelected
    default:
      return value
  }
}
