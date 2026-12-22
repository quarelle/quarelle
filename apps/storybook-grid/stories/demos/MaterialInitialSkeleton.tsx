import { useEffect, useState } from 'react'
import Skeleton from '@mui/material/Skeleton'
import { DataGrid, useCreateTable, type UiRoleProps } from '@quarelle/core'
import { pagination, quickSearch } from '@quarelle/plugins'

export function MaterialSkeleton({
  animation,
  shape = 'rounded',
  width,
  height,
  ...rest
}: UiRoleProps['Skeleton']) {
  return (
    <Skeleton
      {...rest}
      width={
        shape === 'circle'
          ? (width ?? height ?? 'var(--qrl-comp-skeleton-text-height)')
          : (width ?? '100%')
      }
      height={
        shape === 'circle'
          ? 'auto'
          : (height ?? 'var(--qrl-comp-skeleton-text-height)')
      }
      variant={
        shape === 'circle'
          ? 'circular'
          : shape === 'rectangle'
            ? 'rectangular'
            : 'rounded'
      }
      sx={
        shape === 'circle'
          ? { aspectRatio: 1, alignSelf: 'center' }
          : shape === 'rounded'
            ? { borderRadius: 'var(--qrl-comp-skeleton-radius)' }
            : undefined
      }
      animation={animation}
      aria-hidden
      data-testid="product-skeleton"
    />
  )
}

const components = { Skeleton: MaterialSkeleton }
const columns = [{ accessorKey: 'dataset', header: 'Dataset' }]
const rows = ['Events', 'Sessions', 'Accounts', 'Devices'].map(dataset => ({
  dataset,
}))
const empty: typeof rows = []
const plugins = [quickSearch(), pagination({ initialPageSize: 3 })]
const networkDelay = () =>
  new Promise<void>(resolve => setTimeout(resolve, 2500))

export function ProductInitialSkeletonTable({
  waitForResponse = networkDelay,
}: {
  waitForResponse?: () => Promise<void>
}) {
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    let current = true
    void waitForResponse().then(() => {
      if (current) setLoaded(true)
    })
    return () => {
      current = false
    }
  }, [waitForResponse])
  const table = useCreateTable({
    columns,
    plugins,
    getRowId: row => row.dataset,
    data: loaded ? rows : empty,
    loading: loaded ? false : 'initial',
    skeletonOptions: { columnControls: true },
    enableToolbar: true,
    enableStatusBar: true,
  })
  return <DataGrid table={table} components={components} height={280} />
}
