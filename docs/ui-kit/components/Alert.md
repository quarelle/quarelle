# Alert

## Использование

Alert показывает результат действия или предупреждает о проблеме рядом с затронутыми данными.

```tsx
import { useState } from 'react'
import { Alert, Button } from '@quarelle/ui'

function RefreshError({ retry }: { retry: () => void }) {
  const [shown, setShown] = useState(true)
  return (
    <Alert
      shown={shown}
      tone="error"
      title="Не удалось обновить данные"
      action={<Button onClick={retry}>Повторить</Button>}
      dismiss={{ label: 'Скрыть', onClick: () => setShown(false) }}
    />
  )
}
```

Ожидание повтора показывает Button. По умолчанию сообщение имеет роль group и доступное имя по заголовку. Для нового сообщения без смены фокуса можно задать role="status". Для срочной ошибки используйте role="alert".

## Варианты

Нейтральное сообщение даёт справку, успешное подтверждает результат. Предупреждение указывает на риск, ошибка сообщает, что действие не удалось. Действие и закрытие независимы. Можно предложить повтор, разрешить скрыть сообщение или дать обе возможности.

```tsx
<>
  <Alert title="Данные обновляются каждый час" />
  <Alert tone="success" title="Данные обновлены" />
  <Alert tone="warning" title="Часть данных устарела" />
  <Alert tone="error" title="Не удалось обновить данные" />
</>
```

Свой значок передайте через icon. Значение false скрывает его.

## Поведение

### Перенос текста и действий

В режиме `inline` длинное описание сокращается. Чтобы прочитать его целиком, наведите указатель или перейдите к описанию клавишей Tab. Если для заголовка, кнопок и начала описания не хватает места, плашка показывает весь текст и переносит действие под него. Закрытие остаётся справа вверху. При расширении плашка возвращается к одной строке.

Выберите `stacked`, если описание всегда нужно видеть целиком.

При смене сообщения плашка в потоке плавно меняет высоту. Чтобы соседние элементы плавно заняли её место, передайте `shown={false}` и оставьте Alert в дереве React. Внешние отступы и интервалы между элементами задаёт контейнер. Плашки с `position: absolute` или `fixed` затухают без сворачивания.

```tsx
<Alert
  tone="error"
  layout="stacked"
  title="Сбой связи"
  description="До восстановления соединения доступны только сохранённые данные."
  action={<Button onClick={retry}>Повторить</Button>}
  dismiss={{ label: 'Скрыть', onClick: hide }}
/>
```

### Подтверждение действия

Запросите подтверждение рядом с черновиком, если пользователь может продолжать работу. Объясните, какие правки будут потеряны. Поставьте безопасное действие первым и оставьте сообщение до ответа.

```tsx
import { Alert, Button } from '@quarelle/ui'

type Props = {
  onKeep: () => void
  onDiscard: () => void
}

function DiscardChanges({ onKeep, onDiscard }: Props) {
  return (
    <Alert
      tone="warning"
      layout="stacked"
      title="Сбросить правки в черновике?"
      description="Несохранённые изменения будут потеряны без возможности восстановления."
      action={
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Button variant="ghost" onClick={onKeep}>
            Оставить правки
          </Button>
          <Button tone="danger" onClick={onDiscard}>
            Сбросить правки
          </Button>
        </div>
      }
    />
  )
}
```

### Автоматическое скрытие

Оставляйте ошибки и сообщения с важным действием на экране. Короткое подтверждение можно скрыть автоматически. Для каждого нового сообщения задавайте отдельный `key`, чтобы таймер запустился заново. Наведите указатель на сообщение или переведите фокус на крестик. Когда и указатель, и фокус покинут плашку, пять секунд начнут отсчитываться заново.

При закрытии плашка сразу исключается из клавиатурного обхода. Если фокус был внутри, приложение возвращает его на кнопку показа или следующее доступное действие. При автоматическом скрытии оставьте фокус на месте.

```tsx
import { useRef, useState } from 'react'
import { Alert, Button } from '@quarelle/ui'

function Confirmation() {
  const trigger = useRef<HTMLButtonElement>(null)
  const [shown, setShown] = useState(false)
  const dismiss = () => {
    setShown(false)
    trigger.current?.focus()
  }
  return (
    <>
      <Button
        ref={trigger}
        disabled={shown}
        focusableWhenDisabled
        onClick={() => setShown(true)}
      >
        Показать уведомление
      </Button>
      <Alert
        shown={shown}
        role="status"
        tone="success"
        title="Данные обновлены"
        hideAfter={5000}
        onHide={() => setShown(false)}
        dismiss={{ label: 'Скрыть', onClick: dismiss }}
      />
    </>
  )
}
```

[Истории](../../../apps/storybook-ui/stories/UI.Alert.stories.tsx) · [Решение](../../handbook/buttons-and-feedback.md) · [Проверки](../../../apps/storybook-ui/stories/__tests__/visual/alert.test.tsx)

## API

[Свойства Alert и значения по умолчанию](https://quarelle.github.io/ru/api/ui/functions/alert/#props)
