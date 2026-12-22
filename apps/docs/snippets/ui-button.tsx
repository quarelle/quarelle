import { Button } from '@quarelle/ui'

export function RetryButton({
  loading,
  retry,
}: {
  loading: boolean
  retry: () => void
}) {
  return (
    <Button pending={loading} onClick={retry}>
      Retry
    </Button>
  )
}
