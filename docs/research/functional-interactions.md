# Взаимодействия плагинов

В [исходной выборке](functional-pairs.md) 117 пар экспортов. После объединения по владельцам и исключения совпадающих владельцев осталось 92 пары групп. В исходном каталоге 43 из них встречались в одном сценарии. Остальные 49 разобраны ниже. Это снимок до расширения каталога. Номера строк относятся к исходным кандидатам. Более точная проверка может находиться в другом файле.

П — проверка конкретного результата. С — только композиция, геометрия или ограниченный эффект. К — общий контекст, требуется проверить самостоятельный риск. О — отложенный сенсорный сценарий. В выборке 21 проверка результата, 15 ограниченных эффектов, 11 общих конфигураций и 2 отложенных случая. Статус исполнения определяется отдельно. Даже для П вывод ограничен названным эффектом. Связи между двумя участниками одного сценария автоматически не добавляются.

| №   | Группы                          | Класс | Граница проверки                                                                                 | Исходная фикстура                    |
| --- | ------------------------------- | ----- | ------------------------------------------------------------------------------------------------ | ------------------------------------ |
| 1   | filtering × scroll              | К     | Панель фильтра и прокрутка подключены рядом. Проверять смещение при применении фильтра отдельно. | `panel-controls.test.tsx:59`         |
| 2   | scroll × sorting                | П     | XS5. Сортировка сбрасывает позицию в растянутой области.                                         | `scroll-stretch.test.tsx:65`         |
| 3   | pagination × scroll             | К     | Панель содержит оба контрола. Смена страницы с прокруткой здесь не проверяется.                  | `panel-controls.test.tsx:59`         |
| 4   | scroll × server                 | П     | XS5. Переход по виртуальным координатам на серверных данных.                                     | `scroll-stretch.test.tsx:65`         |
| 5   | scroll × summary                | С     | manual-availability. Доступность кнопок при смене плагинов.                                      | `panel-controls.test.tsx:59`         |
| 6   | drafts × scroll                 | С     | manual-availability. Состав панели при смене плагинов.                                           | `panel-controls.test.tsx:59`         |
| 7   | errors × sorting                | П     | ER6. Пересчёт ошибок при сортировке.                                                             | `cell-errors.test.tsx:300`           |
| 8   | errors × pagination             | П     | ER6. Пересчёт при смене страницы.                                                                | `cell-errors.test.tsx:300`           |
| 9   | errors × server                 | П     | ER6. Индикаторы на загруженных серверных строках.                                                | `cell-errors.test.tsx:373`           |
| 10  | cell-selection × filtering      | К     | Фикстура истории подключает выделение. Проверить границы выделения после фильтра.                | `editHistory.dom.test.tsx:145`       |
| 11  | cell-selection × column-pinning | С     | VC13. Совместное оформление выделения и закрепления.                                             | `value-change-flash.test.tsx:620`    |
| 12  | cell-selection × search         | К     | История с поиском не определяет поведение диапазона после поиска.                                | `editHistory.dom.test.tsx:145`       |
| 13  | cell-selection × row-selection  | С     | VC13. Проверяются визуальные слои выделения.                                                     | `value-change-flash.test.tsx:620`    |
| 14  | aggregation × export            | П     | SU13. Выбранная функция итогов в запросе на экспорт.                                             | `columnAggregation.dom.test.tsx:271` |
| 15  | aggregation × menus             | О     | Сенсорное меню итогов. Отдельно проверить обычное меню.                                          | `touch.test.tsx:2220`                |
| 16  | aggregation × server            | П     | GS8 и SU13. Серверные итоги и экспорт.                                                           | `columnAggregation.dom.test.tsx:271` |
| 17  | column-drag × column-pinning    | С     | CN6. Условие отключения анимации, без проверки переноса через границу закрепления.               | `column-motion.test.tsx:104`         |
| 18  | column-pinning × filtering      | К     | Общие настройки. Нужен результат фильтрации закреплённой колонки.                                | `viewSettings.dom.test.tsx:76`       |
| 19  | filtering × visibility          | П     | X12. Фильтрация скрытой колонки.                                                                 | `quickSearchJoined.test.ts:121`      |
| 20  | filtering × history             | П     | UD9. История сохраняется при смене условий.                                                      | `editHistory.dom.test.tsx:145`       |
| 21  | column-pinning × sorting        | К     | Общие настройки. Порядок строк при закреплении отдельно.                                         | `viewSettings.dom.test.tsx:76`       |
| 22  | column-pinning × visibility     | П     | CV15. Восстановление закреплённой колонки.                                                       | `headerGroups.test.ts:50`            |
| 23  | column-pinning × menus          | О     | Сенсорное меню закрепления. Не обобщать на мышь и клавиатуру.                                    | `touch.test.tsx:2176`                |
| 24  | sorting × visibility            | П     | X12. Сортировка по скрытой колонке.                                                              | `app-render.test.tsx:61`             |
| 25  | menus × sorting                 | К     | DCMP7 проверяет передачу ref. Изменение порядка через меню отдельно.                             | `components.test.tsx:217`            |
| 26  | expansion × sorting             | К     | Разные каналы отмены. Нужен результат сортировки раскрытой ветви.                                | `cancellation.dom.test.tsx:125`      |
| 27  | row-selection × sorting         | П     | EX16. Порядок выбранных строк в экспорте.                                                        | `export.test.ts:294`                 |
| 28  | aggregation × infinite-scroll   | П     | CT7. Область итогов при дозагрузке.                                                              | `columnTotals.dom.test.tsx:191`      |
| 29  | aggregation × pagination        | П     | CT4. Область итогов при пагинации.                                                               | `aggregationScope.dom.test.tsx:236`  |
| 30  | aggregation × expansion         | С     | AG3. Включение предка в итог. Смена раскрытия отдельно.                                          | `column-totals.test.tsx:230`         |
| 31  | menus × visibility              | П     | CV14. Скрытие из меню заголовка.                                                                 | `column-visibility.test.tsx:469`     |
| 32  | search × visibility             | П     | QT4. Пересчёт поискового текста после изменения видимости.                                       | `quickSearchJoined.test.ts:121`      |
| 33  | row-selection × visibility      | К     | Совместный рендер. Проверить сохранность выбора при скрытии.                                     | `app-render.test.tsx:61`             |
| 34  | summary × visibility            | П     | modes. Переход из сводки в настройки видимости и обратно.                                        | `status-bar.test.tsx:235`            |
| 35  | expansion × export              | К     | Независимая отмена. Проверить состав экспорта раскрытого дерева.                                 | `cancellation.dom.test.tsx:125`      |
| 36  | history × pagination            | С     | UD9. Устанавливается индекс 0. Переход на другую страницу этим не доказан.                       | `editHistory.dom.test.tsx:145`       |
| 37  | history × search                | П     | UD9. История переживает смену поискового запроса.                                                | `editHistory.dom.test.tsx:145`       |
| 38  | drafts × failure-log            | П     | AO13. Сброс из журнала и отмена сброса.                                                          | `touch.test.tsx:2405`                |
| 39  | expansion × infinite-scroll     | С     | SZ4. Метрики верхнего уровня дерева при дозагрузке.                                              | `treeAria.dom.test.tsx:203`          |
| 40  | expansion × pagination          | С     | SZ3. Метрики верхнего уровня дерева при пагинации.                                               | `treeAria.dom.test.tsx:169`          |
| 41  | drafts × pagination             | П     | DR19. Черновики сохраняются при переходе на другую страницу.                                     | `panel-controls.test.tsx:59`         |
| 42  | expansion × search              | С     | AG3. Включение предка найденной строки в итог.                                                   | `tree-totals.test.tsx:72`            |
| 43  | grouping × search               | К     | Разметка дерева не доказывает состав групп после поиска.                                         | `treeAria.dom.test.tsx:111`          |
| 44  | row-actions × row-drag          | С     | SX2. Геометрия служебных колонок.                                                                | `serviceColumns.test.ts:90`          |
| 45  | expansion × row-actions         | С     | SX2. Геометрия служебных колонок.                                                                | `serviceColumns.test.ts:90`          |
| 46  | row-actions × row-selection     | С     | SX2. Геометрия служебных колонок.                                                                | `theming-matrix.test.tsx:31`         |
| 47  | expansion × grouping            | П     | RE29. При группировке hasChildren не вызывается.                                                 | `lazyChildren.dom.test.tsx:225`      |
| 48  | expansion × row-selection       | С     | DCMP26. Геометрия заглушек при загрузке.                                                         | `components.test.tsx:490`            |
| 49  | drafts × summary                | С     | manual-availability. Панели открываются независимо.                                              | `panel-controls.test.tsx:59`         |
