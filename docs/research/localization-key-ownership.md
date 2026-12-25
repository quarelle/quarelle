# Владельцы подписей грида

Миграция по [ADR 0453](../decisions/0453-label-ownership.md). Замените ключи в словарях приложений, включая JSON. Имена параметров шаблонов сохранены.

[ADR 0182, §8](../decisions/0182-action-catalog.md) закрепляет словарь за кодом, который использует перевод. В [i18next](https://www.i18next.com/principles/namespaces) словари тоже можно разделять по возможностям приложения. У нас при этом остаётся единый плоский словарь приложения.

| Старый ключ                                                 | Новый ключ                                                                                          | Кто читает                                                                                                                                                                                      |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| summaryPage, summaryPages, summaryTable                     | statusSummary.page, statusSummary.pages, statusSummary.table                                        | Индикаторы сводки `src/lib/plugins/statusSummary/index.ts`                                                                                                                                      |
| summaryColumns, summaryPinnedColumns                        | statusSummary.columns, statusSummary.pinnedColumns                                                  | Тот же плагин                                                                                                                                                                                   |
| summaryLeft, summaryRight                                   | statusSummary.left, statusSummary.right                                                             | Разбивка закреплённых колонок по сторонам                                                                                                                                                       |
| summaryHasHidden                                            | statusIndicators.hasHidden                                                                          | Сводка `src/lib/plugins/statusSummary/StatusSummaryButton.tsx`, выделение строк `src/lib/plugins/rowSelection/SelectedRowsCount.tsx` и закрепление строк `src/lib/plugins/rowPinning/index.tsx` |
| writeOverLimit                                              | cellEditing.writeOverLimit                                                                          | Отказ в записи `src/lib/plugins/cellEditing/writeLimit.ts`, текст ошибки и объявление для скринридера                                                                                           |
| saveFailed                                                  | cellEditing.saveFailed                                                                              | Редактор ячеек                                                                                                                                                                                  |
| failureTargetCell, failureTargetRow, failureTargetTable     | objectTarget.cell, objectTarget.row, objectTarget.table                                             | Журнал ошибок, история правок, черновики и редактор                                                                                                                                             |
| actionFailedRetry                                           | Удалить                                                                                             | В реализации нет чтений                                                                                                                                                                         |
| statusSummary                                               | statusSummary.title                                                                                 | Название кнопки и панели сводки                                                                                                                                                                 |
| summaryFiltered, summarySearch, summaryFilters, summaryBoth | filtering.summaryFiltered, filtering.summarySearch, filtering.summaryFilters, filtering.summaryBoth | Общий индикатор фильтрации `src/lib/shared/filtering/FilteredRowsCount.tsx`                                                                                                                     |

Для hasHidden достаточно одного набора в shared/statusIndicators, зарегистрированного тремя владельцами. Так выбор и закрепление строк не импортируют плагин сводки. Для filtering уже есть общий набор у columnFiltering и quickSearch. Отдельный пакет не нужен.

## Проверка миграции

AN12 проверяет чтение свойств GridLabels в core и grid по объявлениям TypeScript. Совпадения с именами иконок и чтения в shared не учитываются.

## Счётчик фильтрации

Удалите `filtering.matchingRows` и `filtering.matchingRowsOf` из словаря приложения. Для полной подписи используйте `filtering.filteredRows` со значением `Показано {shown} из {total}`, для компактной — `filtering.filteredRowsShort` со значением `{shown} / {total}`. Если эти ключи уже заданы, сохраните их переводы. Старые имена теперь считаются неизвестными.
