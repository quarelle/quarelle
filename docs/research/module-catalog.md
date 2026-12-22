# Каталог логических модулей Tessera

[Выводы и методика](module-ownership.md). Снимок для ревью. Раздел задаёт целевого владельца, текущие пути даны относительно src. Полная раскладка по файлам доступна в tmp/module-map.json после запуска проверки.

## core-runtime

| Модуль            | Файлов | Пример исходника                                  |
| ----------------- | -----: | ------------------------------------------------- |
| `alert`           |      5 | `lib/ui/Alert/Alert.tsx`                          |
| `async-loading`   |      2 | `lib/util/preloadable.tsx`                        |
| `bubble`          |      5 | `lib/ui/Bubble/Bubble.tsx`                        |
| `button-controls` |     15 | `lib/ui/Button/Button.tsx`                        |
| `checkbox-view`   |      3 | `lib/ui/Checkbox/CheckboxView.tsx`                |
| `choice-contract` |      3 | `lib/ui/Checkbox/checkboxProps.ts`                |
| `decimal`         |      1 | `lib/util/decimal.ts`                             |
| `diagnostics`     |      1 | `lib/util/logger.ts`                              |
| `field-contract`  |      2 | `lib/ui/Field/fieldProps.ts`                      |
| `field-frame`     |      9 | `lib/ui/Field/Field.tsx`                          |
| `icon-contract`   |      1 | `lib/util/iconComponent.ts`                       |
| `list-item`       |      2 | `lib/ui/ListItem/ListItem.tsx`                    |
| `motion`          |      3 | `lib/ui/animateUi.ts`                             |
| `placeholder`     |     12 | `lib/ui/Skeleton/Skeleton.tsx`                    |
| `popup-surface`   |     32 | `lib/ui/Popup/ItemButton.tsx`                     |
| `react-bindings`  |      8 | `lib/ui/assignRef.ts`                             |
| `tooltip`         |     12 | `lib/ui/Tooltip/Tooltip.tsx`                      |
| `ui-artwork`      |      4 | `lib/ui/icons/EmptyStateIllustration.tsx`         |
| `ui-locale`       |      2 | `lib/ui/Popup/PortalLanguage.tsx`                 |
| `ui-theme`        |     27 | `lib/ui/theme/portalContainer.tsx`                |
| `virtualization`  |      6 | `vendor/tanstack-virtual/react-virtual/index.tsx` |

## plugins-runtime

| Модуль                    | Файлов | Пример исходника                           |
| ------------------------- | -----: | ------------------------------------------ |
| `calendar`                |      5 | `lib/ui/Calendar/Calendar.tsx`             |
| `check-input`             |      1 | `lib/ui/Form/useCheckInput.ts`             |
| `checkbox`                |      1 | `lib/ui/Checkbox/Checkbox.tsx`             |
| `collection-presentation` |      5 | `lib/ui/selection/SelectionFeedback.tsx`   |
| `field-layout`            |      4 | `lib/ui/Field/FieldLayout.tsx`             |
| `menu-sections`           |      4 | `lib/ui/Popup/MenuParts.tsx`               |
| `number-format`           |      2 | `lib/util/measure.ts`                      |
| `option-list`             |      9 | `lib/ui/ListBox/ListBox.tsx`               |
| `radio`                   |      3 | `lib/ui/Radio/Radio.tsx`                   |
| `segment-editing`         |      3 | `lib/ui/Calendar/useSegmentValidation.tsx` |
| `segments`                |      2 | `lib/ui/Segments/Segments.tsx`             |
| `select-trigger`          |      2 | `lib/ui/SelectTrigger/SelectTrigger.tsx`   |
| `selection-model`         |      2 | `lib/ui/selection/groupKeys.ts`            |
| `time-field`              |      3 | `lib/ui/Calendar/TimeField.tsx`            |
| `validation`              |      1 | `lib/ui/Form/validation.ts`                |

## core

| Модуль              | Файлов | Пример исходника                                     |
| ------------------- | -----: | ---------------------------------------------------- |
| `grid-actions`      |     43 | `lib/core/headerActions/ActionPanelContent.tsx`      |
| `grid-appearance`   |     21 | `lib/grid/ActionPlacement.tsx`                       |
| `grid-chrome`       |     28 | `lib/grid/StatusBar/StatusBar.tsx`                   |
| `grid-columns`      |     14 | `lib/core/autosize.ts`                               |
| `grid-composition`  |     26 | `lib/core/pluginBoundary.tsx`                        |
| `grid-contracts`    |      1 | `lib/types/index.ts`                                 |
| `grid-entry`        |      1 | `gridCore.ts`                                        |
| `grid-feedback`     |     49 | `lib/grid/controls/CellIssue/CellIssue.tsx`          |
| `grid-keyboard`     |     25 | `lib/grid/Shortcuts/Shortcuts.tsx`                   |
| `grid-localization` |     10 | `lib/core/localization/react/localization.tsx`       |
| `grid-overflow`     |      7 | `lib/grid/FullTextPopover.tsx`                       |
| `grid-rendering`    |     41 | `lib/grid/CellWrapperContent/CellWrapperContent.tsx` |
| `grid-rows`         |     20 | `lib/core/bodyContributions.ts`                      |
| `grid-values`       |      4 | `lib/core/cellValue.ts`                              |
| `grid-viewport`     |     31 | `lib/core/fastScroll/fastScrollContext.tsx`          |
| `grid-writes`       |      7 | `lib/core/cellWrites.ts`                             |

## plugins

| Модуль                           | Файлов | Пример исходника                                               |
| -------------------------------- | -----: | -------------------------------------------------------------- |
| `feature-action-menus`           |      1 | `lib/plugins/actionMenus/index.ts`                             |
| `feature-back-to-top`            |      6 | `lib/plugins/backToTop/BackToTopButton.tsx`                    |
| `feature-cell-editing`           |     29 | `lib/plugins/cellEditing/CellDraftMark.tsx`                    |
| `feature-cell-errors`            |      3 | `lib/plugins/cellErrors/CellErrorMark.tsx`                     |
| `feature-cell-selection`         |     24 | `lib/plugins/cellSelection/controls/FillFrame/FillFrame.tsx`   |
| `feature-cell-selection-model`   |      5 | `lib/plugins/cellSelectionModel/contribution.ts`               |
| `feature-column-aggregation`     |      8 | `lib/plugins/columnAggregation/headerAction.tsx`               |
| `feature-column-dragging`        |     16 | `lib/plugins/columnDragging/ColumnDraggingComponent.tsx`       |
| `feature-column-filtering`       |     18 | `lib/plugins/columnFiltering/DateFilterPanel.tsx`              |
| `feature-column-filtering-model` |      8 | `lib/plugins/columnFilteringModel/columnFilterTypesFeature.ts` |
| `feature-column-pinning`         |      7 | `lib/plugins/columnPinning/pinHeaderAction.tsx`                |
| `feature-column-sizing`          |     14 | `lib/plugins/columnSizing/ColumnSizingComponent.tsx`           |
| `feature-column-sorting`         |      7 | `lib/plugins/columnSorting/sortHeaderAction.tsx`               |
| `feature-column-sorting-model`   |      6 | `lib/plugins/columnSortingModel/index.ts`                      |
| `feature-column-totals`          |      2 | `lib/plugins/columnTotals/index.ts`                            |
| `feature-column-visibility`      |     14 | `lib/plugins/columnVisibility/ColumnVisibilityMenu.tsx`        |
| `feature-context-menu`           |     10 | `lib/plugins/contextMenu/ContextMenu.tsx`                      |
| `feature-data-export`            |      8 | `lib/plugins/dataExport/ExportButton.tsx`                      |
| `feature-data-export-model`      |     16 | `lib/plugins/dataExportModel/csv.ts`                           |
| `feature-edit-history`           |     12 | `lib/plugins/editHistory/HistoryButtons.tsx`                   |
| `feature-failure-log`            |     10 | `lib/plugins/failureLog/FailureLogButton.tsx`                  |
| `feature-header-action-menu`     |      1 | `lib/plugins/headerActionMenu/index.ts`                        |
| `feature-infinite-scroll`        |     10 | `lib/plugins/infiniteScroll/InfiniteErrorRow.tsx`              |
| `feature-pagination`             |     11 | `lib/plugins/pagination/PageButton.tsx`                        |
| `feature-pagination-model`       |      4 | `lib/plugins/paginationModel/index.ts`                         |
| `feature-quick-search`           |      7 | `lib/plugins/quickSearch/SearchField.tsx`                      |
| `feature-quick-search-model`     |      3 | `lib/plugins/quickSearchModel/index.ts`                        |
| `feature-row-action-menu`        |      1 | `lib/plugins/rowActionMenu/index.ts`                           |
| `feature-row-actions`            |      4 | `lib/plugins/rowActions/index.ts`                              |
| `feature-row-dragging`           |     28 | `lib/plugins/rowDragging/BodyBoundary.tsx`                     |
| `feature-row-expanding`          |     17 | `lib/plugins/rowExpanding/ExpandAllComponent.tsx`              |
| `feature-row-expanding-model`    |      2 | `lib/plugins/rowExpandingModel/index.ts`                       |
| `feature-row-grouping`           |      5 | `lib/plugins/rowGrouping/groupHeaderAction.tsx`                |
| `feature-row-grouping-model`     |      4 | `lib/plugins/rowGroupingModel/groupStage.ts`                   |
| `feature-row-pinning`            |      4 | `lib/plugins/rowPinning/index.tsx`                             |
| `feature-row-pinning-model`      |     10 | `lib/plugins/rowPinningModel/BodyEdges.tsx`                    |
| `feature-row-selection`          |     11 | `lib/plugins/rowSelection/HeadSelectionComponent.tsx`          |
| `feature-row-selection-model`    |      5 | `lib/plugins/rowSelectionModel/index.ts`                       |
| `feature-server-row-model`       |      8 | `lib/plugins/serverRowModel/blockStore.ts`                     |
| `feature-status-summary`         |      5 | `lib/plugins/statusSummary/StatusSummaryButton.tsx`            |
| `feature-text-wrap`              |      5 | `lib/plugins/textWrap/body.tsx`                                |
| `feature-tree-lines`             |      4 | `lib/plugins/treeLines/body.tsx`                               |
| `feature-unsaved-changes`        |      9 | `lib/plugins/unsavedChanges/ProductUnsavedChanges.tsx`         |
| `feature-value-change-flash`     |      5 | `lib/plugins/valueChangeFlash/index.ts`                        |
| `plugin-drag`                    |     16 | `lib/shared/dnd/DragHandler.tsx`                               |
| `plugin-entry`                   |      6 | `drag.tsx`                                                     |
| `plugin-menus`                   |     13 | `lib/shared/ProductActionMenu.tsx`                             |
| `plugin-operations`              |     10 | `lib/shared/cellHooks.ts`                                      |
| `plugin-row-models`              |     12 | `lib/shared/filtering/FilteredRowsCount.tsx`                   |
| `plugin-selection`               |      2 | `lib/shared/SelectionRequest.tsx`                              |
| `plugin-toolbar`                 |      8 | `lib/shared/statusIndicators/controls/StatusBarCount.tsx`      |
| `plugin-values`                  |     15 | `lib/shared/calendar/controls.tsx`                             |
| `tree-decoration`                |      2 | `lib/shared/treeLines/controls/TreeLinesLayer.tsx`             |

## ui

| Модуль              | Файлов | Пример исходника                           |
| ------------------- | -----: | ------------------------------------------ |
| `calendar-entry`    |      1 | `lib/ui/Calendar/index.ts`                 |
| `checkbox-group`    |      2 | `lib/ui/Checkbox/CheckboxGroup.tsx`        |
| `combobox`          |      2 | `lib/ui/Combobox/Combobox.tsx`             |
| `date-field`        |      5 | `lib/ui/Calendar/DateField.tsx`            |
| `form`              |      1 | `lib/ui/Form/Form.tsx`                     |
| `menu`              |      1 | `lib/ui/Popup/Menu.tsx`                    |
| `numeric-field`     |      6 | `lib/ui/NumericField/NumberField.tsx`      |
| `panel-stack`       |      2 | `lib/ui/Popup/PanelStack.tsx`              |
| `phone-field`       |      5 | `lib/ui/Field/PhoneCountry.tsx`            |
| `search-field`      |      1 | `lib/ui/SearchField/SearchField.tsx`       |
| `segmented-links`   |      2 | `lib/ui/Segments/SegmentedLinks.tsx`       |
| `select`            |      2 | `lib/ui/Select/Select.tsx`                 |
| `selection-display` |      3 | `lib/ui/selection/useSelectionSummary.tsx` |
| `switch`            |      3 | `lib/ui/Switch/Switch.tsx`                 |
| `tag`               |      4 | `lib/ui/Tag/Tag.tsx`                       |
| `text-editing`      |      8 | `lib/ui/Field/TextArea.tsx`                |
| `text-link`         |      2 | `lib/ui/TextLink/TextLink.tsx`             |
| `ui-entry`          |      1 | `uiKit.ts`                                 |
