import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Minus, Plus, RotateCcw } from 'lucide-react'
import { Button, IconButton, Popover } from '@quarelle/ui'
import { UiCanvas } from '../../../../examples/storybook/shared/__mocks__/UiCanvas'
import { useStoryLocale } from '../../../../examples/storybook/shared/__mocks__/storyLocale'
import { noControls } from '../../../../examples/storybook/shared/__mocks__/controls'

const meta = {
  title: 'Quarelle/UI Kit/Standards/Elevation',
  id: 'tessera-ui-kit-standards-elevation',
  parameters: noControls(),
} satisfies Meta
export default meta

function Drawing() {
  const ru = useStoryLocale() === 'ru'
  const [zoom, setZoom] = useState(100)
  const title = ru ? 'Масштаб' : 'Zoom'
  const reset = ru ? 'Вернуть масштаб 100%' : 'Reset zoom to 100%'
  const smaller = ru ? 'Уменьшить' : 'Zoom out'
  const larger = ru ? 'Увеличить' : 'Zoom in'
  return (
    <UiCanvas>
      <div
        style={{
          position: 'relative',
          width: 480,
          maxWidth: '100%',
          height: 240,
          background: 'var(--qrl-comp-row-bg)',
        }}
      >
        <svg
          aria-hidden="true"
          width="100%"
          height="100%"
          viewBox="0 0 480 240"
          preserveAspectRatio="xMidYMid slice"
        >
          <g
            transform={`translate(240 120) scale(${zoom / 100}) translate(-240 -120)`}
            fill="none"
            stroke="var(--qrl-comp-control-border)"
          >
            <path
              d="M-240 60H720M-240 180H720M120 -120V360M360 -120V360"
              strokeDasharray="5 5"
            />
            <rect
              x="48"
              y="24"
              width="384"
              height="192"
              rx="24"
              strokeWidth="2"
            />
            {[120, 360].map(x => (
              <circle key={x} cx={x} cy="120" r="44" strokeWidth="2" />
            ))}
            <path d="M120 76H360M120 164H360M-240 120H720" />
          </g>
        </svg>
        <div
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            display: 'flex',
            gap: 8,
          }}
        >
          <Popover>
            <Popover.Trigger>
              <Button variant="overlay">{title}</Button>
            </Popover.Trigger>
            <Popover.Content label={title} align="end" width={180}>
              <Popover.Body>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <IconButton
                    label={smaller}
                    tooltipSide="bottom"
                    disabled={zoom === 50}
                    onClick={() => setZoom(zoom - 25)}
                  >
                    <Minus size={16} />
                  </IconButton>
                  <output>{zoom}%</output>
                  <IconButton
                    label={larger}
                    tooltipSide="bottom"
                    disabled={zoom === 200}
                    onClick={() => setZoom(zoom + 25)}
                  >
                    <Plus size={16} />
                  </IconButton>
                </div>
              </Popover.Body>
            </Popover.Content>
          </Popover>
          <IconButton
            variant="overlay"
            label={reset}
            onClick={() => setZoom(100)}
          >
            <RotateCcw size={16} />
          </IconButton>
        </div>
      </div>
    </UiCanvas>
  )
}

export const Layers: StoryObj<typeof meta> = { render: () => <Drawing /> }
