import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsTranslation, DocsStates } from './DocsText'
import markdown from '../../../docs/ui-kit/components/Alert.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

export const alertDocs = {
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'Alert shows the outcome of an action or a problem next to the affected content.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { Alert, Button } from '@quarelle/ui'\n\nfunction RefreshError({ retry }: { retry: () => void }) {\n  const [shown, setShown] = useState(true)\n  return (\n    <Alert\n      shown={shown}\n      tone=\"error\"\n      title=\"Couldn't refresh the data\"\n      action={<Button onClick={retry}>Retry</Button>}\n      dismiss={{ label: 'Dismiss', onClick: () => setShown(false) }}\n    />\n  )\n}"
        }
      />
    ),
  },
  variants: guide.variants,
  compare: {
    ru: guide.description('Варианты'),
    en: 'Neutral messages provide context. Success confirms a result, warning highlights a risk, and error indicates a failure. Actions and dismissal are independent. You can offer a retry, let users dismiss the message, or provide both.',
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: (
      <Source
        language="tsx"
        code={
          '<>\n  <Alert title="Data refreshes every hour" />\n  <Alert tone="success" title="Data updated" />\n  <Alert tone="warning" title="Some data is out of date" />\n  <Alert tone="error" title="Couldn\'t refresh the data" />\n</>'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  layout: guide.state({
    title: { ru: 'Перенос текста и действий', en: 'Wrapping text and actions' },
    description:
      'In inline mode, hover or press Tab to read a truncated description in full. When the title and buttons no longer fit side by side, the full text wraps and the action moves below it. The close button stays at the top right. Use stacked to always show the full description.',
    example:
      '<Alert\n  tone="error"\n  layout="stacked"\n  title="Connection lost"\n  description="Only previously saved data is available until the connection is restored."\n  action={<Button onClick={retry}>Retry</Button>}\n  dismiss={{ label: \'Dismiss\', onClick: hide }}\n/>',
  }),
  confirmation: guide.state({
    title: { ru: 'Подтверждение действия', en: 'Confirming an action' },
    description:
      'Ask for confirmation next to the draft when users can continue working. Explain which changes will be lost. Put the safe action first and keep the message visible until the user responds.',
    example:
      'import { Alert, Button } from \'@quarelle/ui\'\n\ntype Props = {\n  onKeep: () => void\n  onDiscard: () => void\n}\n\nfunction DiscardChanges({ onKeep, onDiscard }: Props) {\n  return (\n    <Alert\n      tone="warning"\n      layout="stacked"\n      title="Discard changes to the draft?"\n      description="Unsaved changes will be lost and cannot be recovered."\n      action={\n        <div style={{ display: \'flex\', flexWrap: \'wrap\', gap: 8 }}>\n          <Button variant="ghost" onClick={onKeep}>Keep changes</Button>\n          <Button tone="danger" onClick={onDiscard}>Discard changes</Button>\n        </div>\n      }\n    />\n  )\n}',
  }),
  timer: guide.state({
    title: { ru: 'Автоматическое скрытие', en: 'Auto hide' },
    description:
      'Keep errors and important actions visible. A brief confirmation can disappear automatically. Give each new message its own React `key` to restart the timer. Hover over the message or focus its close button. The five seconds restart once both pointer and focus leave. Return focus to the trigger on manual dismissal. Leave focus in place when the timer expires.',
    example:
      'import { useRef, useState } from \'react\'\nimport { Alert, Button } from \'@quarelle/ui\'\n\nfunction Confirmation() {\n  const trigger = useRef<HTMLButtonElement>(null)\n  const [shown, setShown] = useState(false)\n  const dismiss = () => {\n    setShown(false)\n    trigger.current?.focus()\n  }\n  return (\n    <>\n      <Button ref={trigger} disabled={shown} focusableWhenDisabled onClick={() => setShown(true)}>\n        Show notification\n      </Button>\n      <Alert\n        shown={shown}\n        role="status"\n        tone="success"\n        title="Data updated"\n        hideAfter={5000}\n        onHide={() => setShown(false)}\n        dismiss={{ label: \'Dismiss\', onClick: dismiss }}\n      />\n    </>\n  )\n}',
  }),
} satisfies DocsStates

export const api = uiPages.Alert
