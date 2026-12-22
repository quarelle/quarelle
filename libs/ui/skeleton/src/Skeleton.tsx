import '../../theme/src/theme.css'
import type { SkeletonProps } from './skeletonProps'
import { memo, useContext } from 'react'

import clsx from 'clsx'

import { SkeletonContext } from './SkeletonContext'
import styles from './Skeleton.module.css'

export type { SkeletonProps } from './skeletonProps'

/** Скелет с волной: в рамке грида его блик — часть общей полосы (ADR 0121). */
export const SKELETON_WAVE_ATTRIBUTE = 'data-qrl-skeleton-wave'

/**
 * A skeleton placeholder for loading data.
 */
const StockSkeleton = memo(
  ({
    shape = 'rounded',
    width,
    height,
    animation = 'wave',
    className,
    style,
  }: SkeletonProps) => (
    <span
      data-qrl-ui=""
      aria-hidden="true"
      data-shape={shape}
      className={clsx(
        styles.skeleton,
        animation === 'wave' && styles.wave,
        className,
      )}
      data-skeleton=""
      {...(animation === 'wave' && { [SKELETON_WAVE_ATTRIBUTE]: '' })}
      style={
        shape === 'circle'
          ? { width: width ?? height, ...style }
          : { width, height, ...style }
      }
    />
  ),
)

export const Skeleton = memo((props: SkeletonProps) => {
  const Placeholder = useContext(SkeletonContext) ?? StockSkeleton
  const content = <Placeholder animation="wave" {...props} />
  return Placeholder === StockSkeleton ? (
    content
  ) : (
    <SkeletonContext.Provider value={undefined}>
      {content}
    </SkeletonContext.Provider>
  )
})

Skeleton.displayName = 'Skeleton'
