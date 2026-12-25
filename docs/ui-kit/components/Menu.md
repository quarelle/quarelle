# Menu

## Использование

Menu открывает список команд и настроек для текущего объекта.

```tsx
import { Button, Menu } from '@quarelle/ui'

export function DocumentMenu({
  copyDocument,
  printDocument,
}: {
  copyDocument: () => void
  printDocument: () => void
}) {
  return (
    <Menu>
      <Menu.Trigger>
        <Button>Документ</Button>
      </Menu.Trigger>
      <Menu.Content>
        <Menu.Item onSelect={copyDocument}>Создать копию</Menu.Item>
        <Menu.Item onSelect={printDocument}>Напечатать</Menu.Item>
      </Menu.Content>
    </Menu>
  )
}
```

Для произвольной формы подходит Popover. У Menu.Trigger одна кнопка с поддержкой ref. Состояние открытия можно задать через open и onOpenChange или оставить меню с defaultOpen.

## Варианты

Команда выполняет действие, флажок меняет независимую настройку, а группа переключателей позволяет выбрать один вариант. Объединяйте связанные пункты в `Menu.Group`. Чтобы отделить команду без заголовка, добавьте `Menu.Separator`. Свойство `danger` выделяет пункт цветом. Перед необратимым удалением закройте меню и запросите подтверждение в приложении.

```tsx
<Menu>
  <Menu.Trigger>
    <Button>Документ</Button>
  </Menu.Trigger>
  <Menu.Content>
    <Menu.Group label="Файл">
      <Menu.Item onSelect={copyDocument}>Создать копию</Menu.Item>
      <Menu.Item onSelect={printDocument}>Напечатать</Menu.Item>
    </Menu.Group>
    <Menu.Separator />
    <Menu.Item danger onSelect={confirmDeletion}>
      Удалить
    </Menu.Item>
  </Menu.Content>
</Menu>
```

У Menu.Separator нет свойств. Ставьте его между командами. В start и end передавайте неинтерактивное содержимое. При отказе от удаления верните фокус на кнопку меню.

## Поведение

### Длинные команды

Оставляйте команду целиком. Если она занимает несколько строк, нажатие на любую строку выполняет одно и то же действие.

```tsx
<Menu>
  <Menu.Trigger>
    <Button>Отображение</Button>
  </Menu.Trigger>
  <Menu.Content>
    <Menu.CheckboxItem checked={changes} onCheckedChange={setChanges}>
      Выделять изменения, внесённые после последнего просмотра документа
    </Menu.CheckboxItem>
  </Menu.Content>
</Menu>
```

### Клавиатура

Enter открывает меню. Стрелки вверх и вниз перемещают фокус между пунктами. Для перехода к команде введите первые буквы её названия. Escape возвращает фокус на кнопку.

```tsx
<Menu>
  <Menu.Trigger>
    <Button>Документ</Button>
  </Menu.Trigger>
  <Menu.Content>
    <Menu.Item onSelect={copyDocument}>Создать копию</Menu.Item>
    <Menu.Item onSelect={printDocument}>Напечатать</Menu.Item>
    <Menu.Separator />
    <Menu.Item danger onSelect={confirmDeletion}>
      Удалить
    </Menu.Item>
  </Menu.Content>
</Menu>
```

### Независимые настройки

Пробел или щелчок меняет состояние флажка. Меню остаётся открытым, чтобы можно было изменить несколько настроек подряд.

```tsx
<Menu>
  <Menu.Trigger>
    <Button>Отображение</Button>
  </Menu.Trigger>
  <Menu.Content>
    <Menu.CheckboxItem checked={lines} onCheckedChange={setLines}>
      Номера строк
    </Menu.CheckboxItem>
    <Menu.CheckboxItem checked={comments} onCheckedChange={setComments}>
      Комментарии
    </Menu.CheckboxItem>
  </Menu.Content>
</Menu>
```

### Одиночный выбор

В группе отмечен один вариант. После выбора меню закрывается. Для ввода значения в форме используйте Select.

```tsx
<Menu>
  <Menu.Trigger>
    <Button>Масштаб</Button>
  </Menu.Trigger>
  <Menu.Content>
    <Menu.RadioGroup value={zoom} onValueChange={setZoom}>
      {['75%', '100%', '125%'].map(value => (
        <Menu.RadioItem key={value} value={value}>
          {value}
        </Menu.RadioItem>
      ))}
    </Menu.RadioGroup>
  </Menu.Content>
</Menu>
```

### Вложенные разделы

Раздел открывает дочерние команды в том же окне. Войдите в «Файл», затем в «Форматы» нажатием Enter или стрелки вправо. Стрелка влево и Escape возвращают на исходный пункт. На верхнем уровне Escape закрывает меню.

Открытие всегда начинается с корня. При закрытии уведомления `onOpenChange(false)` приходят от вложенного раздела к родительскому. Если приложение оставляет управляемое меню открытым, путь сохраняется. Когда родительский раздел запрашивает новые команды, меню показывает его загрузку или ошибку. Для динамических пунктов сохраняйте стабильные ключи и уникальные идентификаторы разделов.

Имя открытого меню соответствует текущему разделу. Язык берётся из контекста UI Kit. Чтобы изменить подпись возврата, передайте `backLabel`. Правила обновления и фокуса закреплены в [ADR 0372](../../decisions/0372-menu-continuity.md).

```tsx
<Menu>
  <Menu.Trigger>
    <Button>Документ</Button>
  </Menu.Trigger>
  <Menu.Content backLabel={title => 'Назад из раздела ' + title}>
    <Menu.Section id="file" title="Файл">
      <Menu.Section id="formats" title="Форматы">
        <Menu.Item onSelect={savePdf}>PDF</Menu.Item>
        <Menu.Item onSelect={saveCsv}>CSV</Menu.Item>
      </Menu.Section>
    </Menu.Section>
    <Menu.Item onSelect={copyDocument}>Создать копию</Menu.Item>
  </Menu.Content>
</Menu>
```

Используйте уникальные id во всём меню. Размещайте Section непосредственно внутри Content, Group, другого раздела или фрагмента. Для разделов с полями и формами используйте [PanelStack](PanelStack.md).

### Обновление разделов

Если открытый раздел исчез, переместился или стал недоступен, меню возвращается к ближайшему доступному уровню. В «Избранном» открепите последний документ. Фокус перейдёт к команде «Закрепить отчёт». Повторное закрепление вернёт раздел без автоматического входа в него.

```tsx
function Favorites() {
  const [pinned, setPinned] = useState(true)
  return (
    <Menu>
      <Menu.Trigger>
        <Button>Документ</Button>
      </Menu.Trigger>
      <Menu.Content>
        {pinned && (
          <Menu.Section id="favorites" title="Избранное">
            <Menu.Item closeOnSelect={false} onSelect={() => setPinned(false)}>
              Открепить отчёт
            </Menu.Item>
          </Menu.Section>
        )}
        <Menu.Item
          disabled={pinned}
          closeOnSelect={false}
          onSelect={() => setPinned(true)}
        >
          Закрепить отчёт
        </Menu.Item>
      </Menu.Content>
    </Menu>
  )
}
```

### Возврат фокуса

Откройте меню и прокрутите документ. Когда кнопка полностью скроется, меню закроется и фокус останется в области прокрутки. Вернитесь к началу и выберите «В архив». Кнопка меню станет недоступной, поэтому фокус перейдёт на «Вернуть из архива».

```tsx
function DocumentActions({ paragraphs }: { paragraphs: string[] }) {
  const [archived, setArchived] = useState(false)
  return (
    <div
      role="region"
      aria-label="Отчёт"
      tabIndex={0}
      style={{ maxHeight: 160, overflow: 'auto', padding: 8 }}
    >
      <div style={{ display: 'flex', gap: 8 }}>
        <Menu>
          <Menu.Trigger>
            <Button disabled={archived}>Документ</Button>
          </Menu.Trigger>
          <Menu.Content>
            <Menu.Item onSelect={() => setArchived(true)}>В архив</Menu.Item>
          </Menu.Content>
        </Menu>
        {archived && (
          <Button onClick={() => setArchived(false)}>Вернуть из архива</Button>
        )}
      </div>
      {paragraphs.map(text => (
        <p key={text}>{text}</p>
      ))}
    </div>
  )
}
```

## Состояния

### Загрузка раздела

Пока команды загружаются, можно вернуться к остальным пунктам. В примере первая загрузка шаблонов завершается ошибкой. Выберите «Повторить», чтобы открыть список. Без onRetry сообщение об ошибке остаётся обычным текстом.

```tsx
<Menu>
  <Menu.Trigger>
    <Button>Документ</Button>
  </Menu.Trigger>
  <Menu.Content backLabel={title => 'Назад из раздела ' + title}>
    <Menu.Section
      id="templates"
      title="Шаблоны"
      loadingState={loadingState}
      loadErrorMessage="Не удалось загрузить шаблоны"
      retryLabel="Повторить"
      onOpenChange={open => (open ? loadTemplates() : cancelLoading())}
      onRetry={loadTemplates}
    >
      <Menu.Item onSelect={createReport}>Отчёт</Menu.Item>
    </Menu.Section>
    <Menu.Item onSelect={copyDocument}>Создать копию</Menu.Item>
  </Menu.Content>
</Menu>
```

### Выполнение команды

Пока готовится файл, приложение показывает индикатор в `end` и блокирует повторный запуск. Передайте `closeOnSelect={false}`, чтобы оставить меню открытым. Закрытие меню не отменяет запрос.

```tsx
<Menu>
  <Menu.Trigger>
    <Button>Документ</Button>
  </Menu.Trigger>
  <Menu.Content>
    <Menu.Item
      disabled={loading}
      closeOnSelect={false}
      onSelect={download}
      end={loading ? <Spinner /> : undefined}
    >
      Скачать
    </Menu.Item>
    <Menu.Item disabled onSelect={printDocument}>
      Напечатать
    </Menu.Item>
  </Menu.Content>
</Menu>
```

[Истории](../../../apps/storybook-ui/stories/UI.Menu.stories.tsx) · [Решение](../../decisions/0326-menu-presentation.md)

## API

[Свойства Menu и значения по умолчанию](https://quarelle.github.io/ru/api/ui/variables/menu/#props)
