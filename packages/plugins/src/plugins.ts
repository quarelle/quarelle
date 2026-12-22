// Публичный вход композиции плагинов: фабрики встроенных плагинов как
// примитивы presence-based композиции.
//
//   import { rowSelection, columnSorting } from '@quarelle/plugins'
//   useCreateTable({ columns, data, plugins: [rowSelection(), columnSorting()] })
export * from './features'
export * from './labelSets'
