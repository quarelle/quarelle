# Предложение для TanStack Virtual

[Патч для upstream](0001-measurements-from-first-changed-key.patch) переносит только пересчёт позиций от первого изменённого ключа в однополосном списке. Решение о публикации принимает автор. Текущие отличия Quarelle, проверку VF2 и порядок обновления описывает [инструкция локальной копии](../../../libs/runtime/virtualization/src/tanstack-virtual/README.md).

Патч подготовлен 27 октября 2026 года на коммите `18d08351` ветки `main` в [TanStack/virtual](https://github.com/TanStack/virtual). Ветка предложения и [зафиксированный источник Quarelle](../../../libs/runtime/virtualization/src/tanstack-virtual/upstream.json) имеют разные ревизии. Не применяйте этот файл поверх локального `tessera.patch`.

## Проверка предложения

1. В отдельном чистом клоне TanStack Virtual проверьте наличие исходного коммита. В Git Bash укажите в `QUARELLE_ROOT` абсолютный путь к Quarelle. Для воспроизведения исходного эксперимента выполните из корня клона следующие команды.

   ```bash
   git switch -c perf/measurements-from-first-changed-key 18d08351
   git am --3way "$QUARELLE_ROOT/docs/upstream/tanstack-virtual-pr/0001-measurements-from-first-changed-key.patch"
   ```

2. Возьмите Node из `.nvmrc` и pnpm из `packageManager` **этого клона**. Проверьте изменение командами исходной ревизии.

   ```bash
   pnpm install --frozen-lockfile
   cd packages/virtual-core
   pnpm test:lib && pnpm test:types && pnpm test:eslint
   pnpm vitest run tests/incremental-measurements.test.ts
   pnpm vitest bench --run -t "Count change"
   ```

3. Для контрольного замера возьмите вторую чистую копию на том же базовом коммите. Скопируйте из ветки предложения только файлы `tests/incremental-measurements.test.ts` и `tests/bench.bench.ts` пакета. Повторите две последние команды при тех же настройках. В исходном эксперименте на базе без правки падали шесть из восьми тестов. При постоянной оценке без измерений сверка ключей замедляла расчёт. Сохраните этот случай в сравнении.
4. Перед отправкой проверьте, осталась ли проблема на текущей ветке `main` исходного проекта. Повторите сравнение на новой базе и обновите результаты в тексте предложения. В коммит входят изменение `getMeasurements`, тест, бенчмарк и changeset. Публикация ветки и PR выполняется отдельно с разрешения автора.
5. Если изменение войдёт в релиз upstream, сначала обновите локальную копию по её инструкции, затем исключите только совпадающие изменения и проверьте оставшиеся оптимизации по [Why TanStack, and where we left it](../../handbook/why-tanstack.md). Само принятие PR не меняет поставку Quarelle.

## Текст PR

Ниже приведён исторический результат для Node под Windows без замедления. В PR используйте только воспроизведённые на его базе цифры.

```markdown
## What

When only `count` or `getItemKey` changes, `getMeasurements` for a single-lane list now
keeps the previous build up to the first index whose key differs and rebuilds from there,
instead of from index 0.

The previous build is reused only when every other layout input is the same:
`paddingStart`, `scrollMargin`, `gap`, `estimateSize` identity and the item size cache
version. Multi-lane lists, lane settling and a pending `resizeItem` minimum keep the
current behaviour.

## Why

Appending a page to a long list (infinite scroll, lazy tree children, server-side
pagination) re-estimated and re-looked-up every item before it. With measured items or a
non-trivial `estimateSize`, that dominated the update.

## Benchmark

`pnpm vitest bench --run -t "Count change"`, 100 000 items, 100 items added and removed
per iteration, ops/s (higher is better):

| Where  | Sizes              | main | this PR    |
| ------ | ------------------ | ---- | ---------- |
| end    | constant estimate  | 919  | 841 (−9%)  |
| end    | all items measured | 296  | 818 (×2.8) |
| end    | costly estimate    | 209  | 818 (×3.9) |
| middle | constant estimate  | 912  | 806 (−12%) |
| middle | all items measured | 277  | 433 (×1.6) |
| middle | costly estimate    | 197  | 303 (×1.5) |

The cheapest case is slightly slower: comparing the keys of the unchanged prefix costs
about as much as recomputing items with a constant estimate. If that matters, a follow-up
could accept a hint with the first changed index and skip the comparison.

## Tests

`tests/incremental-measurements.test.ts` checks that the result equals a fresh virtualizer
with the same measured sizes (append, insert and remove in the middle, truncate, swap,
index keys) and that `estimateSize` is not called for the unchanged prefix. Six of the
eight tests fail on `main`.
```
