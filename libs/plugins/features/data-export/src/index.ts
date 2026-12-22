import { csvFormat } from '../../data-export-model/src/csv'
import { xlsxFormat } from '../../data-export-model/src/xlsx'

export { dataExport, type ExportOptions } from './registry'
export {
  csvFormat,
  type CsvFormatOptions,
} from '../../data-export-model/src/csv'
export {
  xlsxFormat,
  type XlsxFormatOptions,
} from '../../data-export-model/src/xlsx'
export type {
  ExportAllow,
  ExportColumn,
  ExportColumnDataType,
  ExportContent,
  ExportContext,
  ExportColumns,
  ExportData,
  ExportFormat,
  ExportPreset,
  ExportRequest,
  ExportRows,
  ExportSettings,
  ExportValueContext,
} from '../../data-export-model/src/types'

/** Ready-made export formats. An object, not a factory function: the barrel's factories are plugins. */
export const exportFormats: {
  csv: typeof csvFormat
  xlsx: typeof xlsxFormat
} = { csv: csvFormat, xlsx: xlsxFormat }
export type { ExportPanelChoice, ProductExportPanelProps } from './panelModel'
