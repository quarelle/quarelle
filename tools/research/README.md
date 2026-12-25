# Исследовательские сценарии

Здесь хранятся эксперименты с вариантами поставки и исходные измерения для документов в docs/research. Сценарии с путями src/lib, src/vendor и dist/lib относятся к ревизиям до физического переноса. Для воспроизведения исторических результатов используйте исходники, сборщик и сценарий одной ревизии. Эти эксперименты не входят в CI.

Для проверки текущего графа используйте `pnpm run check:workspace`, для состава входов кэша — `pnpm run check:package-inputs`, для поставки — `pnpm run build:packages` и `pnpm run check:archives`. Действующая карта модулей находится в [каталоге проектов](../workspace/sourceCatalog.mjs).

## Материалы [архива](../../docs/research/README.md)

- [Инвентаризация типов](core-public-types.mjs) читает [таблицу экспортов](../../docs/research/core-public-types.md) и предполагает наличие монолита.
- [Проба serverAction](server-action-probe.mjs) зависит от старой сборки [эксперимента](../../docs/research/server-action-dependencies.md).
- [Замер иконок](grid-plugin-icons.mjs) рассчитан на [состав ключей во время переноса](../../docs/research/grid-plugin-icons.md).
- [Сравнение поставки](../../docs/research/three-public-packages.md) использует [размеры](widget-benchmark/supply.csv) и [версии npm](widget-benchmark/supply-npm.csv). [Скрипт](widget-benchmark/supply.mjs) пишет новые результаты в `tmp/`. Сравнивайте их отдельно от исходного замера.
