# 0472. Внутренние типы адаптеров грида

- **Слой:** L1 и L4, DataGrid и Grid UI. Грид определяет контракт замены представлений и границы публичного API.

Статус — принято. Уточняет [0243](0243-design-system-components.md), [0385](../handbook/packages-and-boundaries.md) и [0465](0465-grid-component-adapters.md).

По итогам [аудита](../research/adapter-helper-types.md) из старого входа /ui удалены UiAdapterProps, UiRoleComponent и UiSkeletonGeometry. Определения остаются внутренними. Для подмен используйте UiRoleProps и UiComponents из @tessera-grid/core. Пример и ограничения ref приведены в аудите.

В архиве core проверяются адаптеры с forwardRef, типом входного ref и геометрией скелета, включая отрицательные примеры. Набор ролей, которые принимают skeleton, и поведение загрузки не меняются. Фактические потребители рассмотрены в [аудите скелетов](../research/grid-skeleton-usage.md).

Ревью 23 имён завершено. Вход /ui пока сохраняет совместимость для useUiComponent, UiComponents и UiRoleProps, уже доступных из core. Удаление самого входа требует отдельной миграции.
