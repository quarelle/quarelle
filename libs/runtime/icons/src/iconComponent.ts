import type { ComponentType } from 'react'

/**
 * Icons receive only a size and a class — enough for lucide icons and for the in-house
 * `SvgIcon`. The narrow type avoids incompatibilities between `SVGProps` and `LucideProps`.
 */
export type IconComponent = ComponentType<{
  width?: number | string
  height?: number | string
  className?: string
}>
