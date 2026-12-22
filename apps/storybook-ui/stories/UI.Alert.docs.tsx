import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsTranslation, DocsStates } from './DocsText'
export const alertDocs = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Alert показывает результат действия или предупреждает о проблеме рядом с затронутыми данными.',
    en: 'Alert shows the outcome of an action or a problem next to the affected content.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { Alert, Button } from '@quarelle/ui'\n\nfunction RefreshError({ retry }: { retry: () => void }) {\n  const [shown, setShown] = useState(true)\n  return (\n    <Alert\n      shown={shown}\n      tone=\"error\"\n      title=\"Не удалось обновить данные\"\n      action={<Button onClick={retry}>Повторить</Button>}\n      dismiss={{ label: 'Скрыть', onClick: () => setShown(false) }}\n    />\n  )\n}"
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          "import { useState } from 'react'\nimport { Alert, Button } from '@quarelle/ui'\n\nfunction RefreshError({ retry }: { retry: () => void }) {\n  const [shown, setShown] = useState(true)\n  return (\n    <Alert\n      shown={shown}\n      tone=\"error\"\n      title=\"Couldn't refresh the data\"\n      action={<Button onClick={retry}>Retry</Button>}\n      dismiss={{ label: 'Dismiss', onClick: () => setShown(false) }}\n    />\n  )\n}"
        }
      />
    ),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  compare: {
    ru: 'Нейтральное сообщение даёт справку, успешное подтверждает результат. Предупреждение указывает на риск, ошибка сообщает, что действие не удалось. Действие и закрытие независимы. Можно предложить повтор, разрешить скрыть сообщение или дать обе возможности.',
    en: 'Neutral messages provide context. Success confirms a result, warning highlights a risk, and error indicates a failure. Actions and dismissal are independent. You can offer a retry, let users dismiss the message, or provide both.',
  },
  variantCode: {
    ru: (
      <Source
        language="tsx"
        code={
          '<Alert title="Данные обновляются каждый час" />\n<Alert tone="success" title="Данные обновлены" />\n<Alert tone="warning" title="Часть данных устарела" />\n<Alert tone="error" title="Не удалось обновить данные" />'
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          '<Alert title="Data refreshes every hour" />\n<Alert tone="success" title="Data updated" />\n<Alert tone="warning" title="Some data is out of date" />\n<Alert tone="error" title="Couldn\'t refresh the data" />'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  layout: {
    title: { ru: 'Перенос текста и действий', en: 'Wrapping text and actions' },
    description: {
      ru: 'В режиме inline длинное описание сокращается. Чтобы прочитать его целиком, наведите указатель или перейдите к описанию клавишей Tab. Если заголовок и кнопки не помещаются рядом, плашка показывает весь текст и переносит действие под него. Закрытие остаётся справа вверху. Выберите stacked, если описание всегда нужно видеть целиком.',
      en: 'In inline mode, hover or press Tab to read a truncated description in full. When the title and buttons no longer fit side by side, the full text wraps and the action moves below it. The close button stays at the top right. Use stacked to always show the full description.',
    },
    example: {
      ru: '<Alert\n  tone="error"\n  layout="stacked"\n  title="Сбой связи"\n  description="До восстановления соединения доступны только сохранённые данные."\n  action={<Button onClick={retry}>Повторить</Button>}\n  dismiss={{ label: \'Скрыть\', onClick: hide }}\n/>',
      en: '<Alert\n  tone="error"\n  layout="stacked"\n  title="Connection lost"\n  description="Only previously saved data is available until the connection is restored."\n  action={<Button onClick={retry}>Retry</Button>}\n  dismiss={{ label: \'Dismiss\', onClick: hide }}\n/>',
    },
  },
  confirmation: {
    title: { ru: 'Подтверждение действия', en: 'Confirming an action' },
    description: {
      ru: 'Запросите подтверждение рядом с черновиком, если пользователь может продолжать работу. Объясните, какие правки будут потеряны. Поставьте безопасное действие первым и оставьте сообщение до ответа.',
      en: 'Ask for confirmation next to the draft when users can continue working. Explain which changes will be lost. Put the safe action first and keep the message visible until the user responds.',
    },
    example: {
      ru: 'import { Alert, Button } from \'@quarelle/ui\'\n\ntype Props = {\n  onKeep: () => void\n  onDiscard: () => void\n}\n\nfunction DiscardChanges({ onKeep, onDiscard }: Props) {\n  return (\n    <Alert\n      tone="warning"\n      layout="stacked"\n      title="Сбросить правки в черновике?"\n      description="Несохранённые изменения будут потеряны без возможности восстановления."\n      action={\n        <div style={{ display: \'flex\', flexWrap: \'wrap\', gap: 8 }}>\n          <Button variant="ghost" onClick={onKeep}>Оставить правки</Button>\n          <Button tone="danger" onClick={onDiscard}>Сбросить правки</Button>\n        </div>\n      }\n    />\n  )\n}',
      en: 'import { Alert, Button } from \'@quarelle/ui\'\n\ntype Props = {\n  onKeep: () => void\n  onDiscard: () => void\n}\n\nfunction DiscardChanges({ onKeep, onDiscard }: Props) {\n  return (\n    <Alert\n      tone="warning"\n      layout="stacked"\n      title="Discard changes to the draft?"\n      description="Unsaved changes will be lost and cannot be recovered."\n      action={\n        <div style={{ display: \'flex\', flexWrap: \'wrap\', gap: 8 }}>\n          <Button variant="ghost" onClick={onKeep}>Keep changes</Button>\n          <Button tone="danger" onClick={onDiscard}>Discard changes</Button>\n        </div>\n      }\n    />\n  )\n}',
    },
  },
  timer: {
    title: { ru: 'Автоматическое скрытие', en: 'Auto hide' },
    description: {
      ru: 'Оставляйте ошибки и сообщения с важным действием на экране. Короткое подтверждение можно скрыть автоматически. Для каждого нового сообщения задавайте отдельный `key`, чтобы таймер запустился заново. Наведите указатель на сообщение или переведите фокус на крестик. Когда и указатель, и фокус покинут плашку, пять секунд начнут отсчитываться заново. При ручном закрытии верните фокус на кнопку показа. При автоматическом скрытии оставьте фокус на месте.',
      en: 'Keep errors and important actions visible. A brief confirmation can disappear automatically. Give each new message its own React `key` to restart the timer. Hover over the message or focus its close button. The five seconds restart once both pointer and focus leave. Return focus to the trigger on manual dismissal. Leave focus in place when the timer expires.',
    },
    example: {
      ru: 'import { useRef, useState } from \'react\'\nimport { Alert, Button } from \'@quarelle/ui\'\n\nfunction Confirmation() {\n  const trigger = useRef<HTMLButtonElement>(null)\n  const [shown, setShown] = useState(false)\n  const dismiss = () => {\n    setShown(false)\n    trigger.current?.focus()\n  }\n  return (\n    <>\n      <Button ref={trigger} disabled={shown} focusableWhenDisabled onClick={() => setShown(true)}>\n        Показать уведомление\n      </Button>\n      <Alert\n        shown={shown}\n        role="status"\n        tone="success"\n        title="Данные обновлены"\n        hideAfter={5000}\n        onHide={() => setShown(false)}\n        dismiss={{ label: \'Скрыть\', onClick: dismiss }}\n      />\n    </>\n  )\n}',
      en: 'import { useRef, useState } from \'react\'\nimport { Alert, Button } from \'@quarelle/ui\'\n\nfunction Confirmation() {\n  const trigger = useRef<HTMLButtonElement>(null)\n  const [shown, setShown] = useState(false)\n  const dismiss = () => {\n    setShown(false)\n    trigger.current?.focus()\n  }\n  return (\n    <>\n      <Button ref={trigger} disabled={shown} focusableWhenDisabled onClick={() => setShown(true)}>\n        Show notification\n      </Button>\n      <Alert\n        shown={shown}\n        role="status"\n        tone="success"\n        title="Data updated"\n        hideAfter={5000}\n        onHide={() => setShown(false)}\n        dismiss={{ label: \'Dismiss\', onClick: dismiss }}\n      />\n    </>\n  )\n}',
    },
  },
} satisfies DocsStates
export const api = {
  Alert: {
    title: [
      'Заголовок и доступное имя сообщения.',
      'Heading and accessible name.',
    ],
    description: ['Пояснение к заголовку.', 'Additional details.'],
    tone: [
      'Тип сообщения и стандартная иконка. По умолчанию neutral.',
      'Message type and default icon. Defaults to neutral.',
    ],
    icon: [
      'Заменяет иконку. false скрывает её.',
      'Overrides the icon. Pass false to hide it.',
    ],
    layout: [
      'По умолчанию inline с автоматическим переносом. В stacked действие всегда под текстом.',
      'Defaults to inline with automatic wrapping. In stacked mode the action always appears below the text.',
    ],
    action: [
      'Действие рядом с сообщением. Ожидание показывает Button.',
      'Action for the message. Button handles its pending state.',
    ],
    dismiss: [
      'Доступное имя и обработчик кнопки закрытия.',
      'Accessible name and handler of the close button.',
    ],
    shown: [
      'При false плашка в потоке плавно освобождает место. Оставьте Alert в дереве React до завершения перехода. По умолчанию true.',
      'Set to false to collapse the space the alert occupies in normal flow. Keep Alert mounted through the transition. Defaults to true.',
    ],
    hideAfter: [
      'Интервал в миллисекундах до вызова onHide. По умолчанию таймера нет.',
      'Milliseconds before onHide. No timer by default.',
    ],
    onHide: [
      'Вызывается по таймеру. Для скрытия передайте shown={false}.',
      'Called on timeout. Set shown to false to hide the message.',
    ],
  },
} satisfies ApiSections
