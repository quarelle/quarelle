# PanelStack

## Использование

PanelStack открывает вложенные разделы в одной панели и возвращает пользователя к исходному пункту.

Откройте настройки, затем профиль и язык. При входе фокус переходит на кнопку возврата. Escape сначала закрывает вложенный контрол, затем возвращает по одному разделу и на корневом уровне закрывает поповер. Возврат восстанавливает прокрутку и фокус исходной строки. Если фокус уже за пределами панели, он остаётся там. Без `path` удаление раздела сокращает путь до ближайшего доступного родителя.

```tsx
import { PanelStack, RadioGroup } from '@quarelle/ui'

;<PanelStack root="settings" backLabel={title => 'Назад к разделу ' + title}>
  <PanelStack.Panel id="settings" title="Настройки">
    <PanelStack.Item to="profile" title="Профиль" />
  </PanelStack.Panel>
  <PanelStack.Panel id="profile" title="Профиль">
    <PanelStack.Item to="language" title="Язык" />
  </PanelStack.Panel>
  <PanelStack.Panel id="language" title="Язык">
    <RadioGroup aria-label="Язык" defaultValue="en">
      <RadioGroup.Item value="en">English</RadioGroup.Item>
      <RadioGroup.Item value="ru">Русский</RadioGroup.Item>
    </RadioGroup>
  </PanelStack.Panel>
</PanelStack>
```

Внутри [Popover](Popover.md) передайте стек в Content с доступным именем label. Ширину и предел высоты задаёт Content. При переходе панель плавно подстраивается под высоту нового раздела. Когда достигнут предел, содержимое под шапкой прокручивается. Раздел управляет своими запросами и показывает результат загрузки.

## Варианты

Измените имя, откройте «Язык» и вернитесь в профиль. По умолчанию поле создаётся заново. С keepMounted посещённый раздел остаётся в памяти и сохраняет введённое имя до закрытия панели.

```tsx
<PanelStack
  root="settings"
  backLabel={title => 'Назад к разделу ' + title}
  defaultPath={['profile']}
  keepMounted
>
  <PanelStack.Panel id="settings" title="Настройки">
    <PanelStack.Item to="profile" title="Профиль" />
  </PanelStack.Panel>
  <PanelStack.Panel id="profile" title="Профиль">
    <TextField label="Имя" defaultValue="Alex" />
    <PanelStack.Item to="language" title="Язык" />
  </PanelStack.Panel>
  <PanelStack.Panel id="language" title="Язык">
    <LanguagePicker />
  </PanelStack.Panel>
</PanelStack>
```

Скрытые разделы сохраняют работающие эффекты. Значения, нужные и после размонтирования стека, храните выше него.

## Поведение

### Длинные заголовки и названия переходов

Заголовок и название перехода переносятся на несколько строк. Если под заголовком не помещается одна строка содержимого, раздел прокручивается вместе с кнопкой возврата. Escape возвращает фокус на исходный переход.

```tsx
<div style={{ width: 220, height: 80 }}>
  <PanelStack root="profile" backLabel={title => 'Назад к разделу ' + title}>
    <PanelStack.Panel
      id="profile"
      title="Персональные настройки профиля пользователя"
    >
      <PanelStack.Item
        to="language"
        title="Язык интерфейса и уведомлений по электронной почте"
        value={language}
      />
    </PanelStack.Panel>
    <PanelStack.Panel
      id="language"
      title="Язык интерфейса и уведомлений по электронной почте"
    >
      {languageOptions}
    </PanelStack.Panel>
  </PanelStack>
</div>
```

### Управление извне

Кнопка «Перейти к языку» открывает сразу второй раздел вложенности. Путь содержит идентификаторы разделов без корневого. Кнопка возврата и Escape сокращают путь на один шаг. Приложение может отклонить переход, оставив путь прежним.

```tsx
import { useState } from 'react'
import { Button, PanelStack } from '@quarelle/ui'

function Settings() {
  const [path, setPath] = useState<string[]>([])
  return (
    <>
      <Button
        onClick={() => setPath(path.length ? [] : ['profile', 'language'])}
      >
        {path.length ? 'К настройкам' : 'Перейти к языку'}
      </Button>
      <PanelStack
        root="settings"
        backLabel={title => 'Назад к разделу ' + title}
        path={path}
        onPathChange={setPath}
      >
        <PanelStack.Panel id="settings" title="Настройки">
          <PanelStack.Item to="profile" title="Профиль" />
        </PanelStack.Panel>
        <PanelStack.Panel id="profile" title="Профиль">
          <PanelStack.Item to="language" title="Язык" />
        </PanelStack.Panel>
        <PanelStack.Panel id="language" title="Язык">
          <LanguagePicker />
        </PanelStack.Panel>
      </PanelStack>
    </>
  )
}
```

Разделы Panel должны быть прямыми дочерними элементами с уникальными идентификаторами. Item можно поместить глубже. Переход на отсутствующий раздел или предка недоступен. Если раздел перестал существовать, стек показывает последний доступный уровень пути.

[Истории](../../../apps/storybook-ui/stories/UI.PanelStack.stories.tsx) · [Решение](../../handbook/popovers-and-tooltips.md) · [Проверки](../../../apps/storybook-ui/stories/__tests__/visual/panel-stack.test.tsx)

## API

[Свойства PanelStack и значения по умолчанию](https://quarelle.github.io/ru/api/ui/variables/panelstack/#props)
