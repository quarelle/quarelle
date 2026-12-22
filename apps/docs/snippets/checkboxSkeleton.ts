import type { UiComponents, UiRoleProps } from '@quarelle/core'

export type Props = UiRoleProps['Checkbox']
type Adapter = NonNullable<UiComponents['Checkbox']>
type Geometry = NonNullable<Adapter['skeleton']>

declare const ProductCheckbox: Adapter
const skeleton = { width: 24, height: 24, radius: 7 } satisfies Geometry
export const components = {
  Checkbox: Object.assign(ProductCheckbox, { skeleton }),
} satisfies UiComponents
