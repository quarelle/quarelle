import { Pin } from 'lucide-react'
import { IconButton } from '@quarelle/ui'

export function ProductPinButton({
  pinned,
  togglePin,
}: {
  pinned: boolean
  togglePin: () => void
}) {
  return (
    <IconButton
      label="Pin column"
      active={pinned}
      aria-pressed={pinned}
      onClick={togglePin}
    >
      <Pin width={16} height={16} />
    </IconButton>
  )
}
