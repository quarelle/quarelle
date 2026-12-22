import { forwardRef } from 'react'
import type { UiComponents, UiRoleProps } from '@quarelle/core'

const ProductField = forwardRef<HTMLInputElement, UiRoleProps['Field']>(
  function ProductField({ start, end, invalid, ...input }, ref) {
    return (
      <div className="product-field" data-invalid={invalid || undefined}>
        <span>{start}</span>
        <input {...input} ref={ref} />
        <span>{end}</span>
      </div>
    )
  },
)

export const components = { Field: ProductField } satisfies UiComponents
