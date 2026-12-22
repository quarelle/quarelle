/**
 * Компайл-тайм проверка вывода `GridFeatures` из набора плагинов (не рантайм-тест).
 * Если вывод схлопнется в `never` или потеряет фичи записи, здесь появится ошибка `tsc`.
 */
import type { GridFeatures } from '../../libs/grid/engine/src/assembly/features'
import type { columnSorting } from '../../libs/plugins/features/column-sorting/src'
import type { rowExpanding } from '../../libs/plugins/features/row-expanding/src'
import type { TableState } from '../../libs/grid/types/src'

type Expect<T extends true> = T
type IsNever<T> = [T] extends [never] ? true : false
type HasKey<T, K extends PropertyKey> = K extends keyof T ? true : false

type Sorting = ReturnType<typeof columnSorting>
type Expanding = ReturnType<typeof rowExpanding>
type HooksOnly = { id: string; hooks: Record<string, unknown> }

type Empty = GridFeatures<readonly []>
type WithPlugins = GridFeatures<readonly [Sorting, Expanding]>
type WithHooksOnly = GridFeatures<readonly [Sorting, HooksOnly]>

export type _E1 = Expect<HasKey<TableState<Empty>, 'columnPinning'>>
export type _P1 = Expect<IsNever<WithPlugins> extends false ? true : false>
export type _P2 = Expect<HasKey<TableState<WithPlugins>, 'sorting'>>
export type _P3 = Expect<HasKey<TableState<WithPlugins>, 'expanded'>>
export type _H1 = Expect<HasKey<TableState<WithHooksOnly>, 'sorting'>>
