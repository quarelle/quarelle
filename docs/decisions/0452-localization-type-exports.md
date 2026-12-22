# 0452. Границы публичных типов локализации

- **Слой:** L1–L3, локализация. Ядро определяет формат словаря, плагины владеют текстами своих возможностей.

Статус — принято. Уточняет [ADR 0182](0182-action-catalog.md) и [ADR 0451](0451-label-set-types.md).

Из входов core и старого пакета удалены три экспорта типов. Состав словарей и поведение грида сохраняются.

- Вместо PluginDictionary для словаря приложения используйте LabelDictionary. Внутреннее пересечение словарей плагинов без зарегистрированных наборов даёт unknown.
- Вместо ExactLabelDictionary для литерала используйте `satisfies LabelDictionary`. Для готового объекта с известными ключами, включая импорт JSON, проверку лишних ключей сохраняет проп localization у DataGrid. Для динамических словарей используйте unknownLabelKeys с наборами владельцев.
- Вместо LabelsOf для конкретного набора используйте [ReturnType](https://www.typescriptlang.org/docs/handbook/utility-types.html#returntypetype), например `ReturnType<typeof notesLabels>`.

Типы GridLabels, LabelDictionary, LabelSet и PluginLabels остаются публичными. Проверка потребителя core компилирует .mts и .cts с отдельным отрицательным тестом для каждого удалённого импорта.
