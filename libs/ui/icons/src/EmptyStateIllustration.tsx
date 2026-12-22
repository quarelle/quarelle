import { useId } from 'react'

import { EMPTY_STATE_SVG } from './emptyStateSvg'
import type { IconComponent } from './uiIcons'
import { LOAD_ERROR_SVG } from './loadErrorSvg'

/**
 * Цвет картинки — доля текста грида на его фоне по светлоте исходного цвета: тёмные
 * детали темнее в светлой теме и светлее в тёмной. Исходные цвета почти белые, поэтому
 * шкала растянута, а белое чуть отходит от фона.
 */
const toThemeColor = (hex: string) => {
  const channels = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
  const lightness = (Math.max(...channels) + Math.min(...channels)) / 2 / 255
  const share = Math.min(100, Math.round(8 + (1 - lightness) * 200))
  return `color-mix(in oklab, var(--qrl-comp-control-color) ${share}%, var(--qrl-comp-bg))`
}

function illustration(svg: string): IconComponent {
  const viewBox = /viewBox="([^"]+)"/.exec(svg)![1]
  const markup = svg
    .replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '')
    .replace(
      /(fill|stroke|stop-color)="(#[0-9a-f]{6})"/gi,
      (_, property: string, hex: string) =>
        `style="${property}: ${toThemeColor(hex)}"`,
    )

  return function Illustration({ width, height, className }) {
    // Несколько заглушек на странице могут иметь разные палитры.
    const id = useId()
    const html = markup.replace(/(id="|url\(#)/g, `$1${id}-`)
    return (
      <svg
        fill="none"
        viewBox={viewBox}
        width={width}
        height={height}
        className={className}
        aria-hidden
        dangerouslySetInnerHTML={{ __html: html }}
      />
    )
  }
}
export const EmptyStateIllustration = illustration(EMPTY_STATE_SVG)
export const LoadErrorIllustration = illustration(LOAD_ERROR_SVG)
