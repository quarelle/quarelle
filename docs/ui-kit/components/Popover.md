# Popover

## Использование

Popover открывает рядом с кнопкой панель с дополнительными сведениями или действиями.

```tsx
import { Button, Popover } from '@quarelle/ui'

;<Popover>
  <Popover.Trigger>
    <Button>Детали встречи</Button>
  </Popover.Trigger>
  <Popover.Content label="Детали встречи">
    Переговорная «Север» · 14:30 – 15:00
  </Popover.Content>
</Popover>
```

Для списка значений используйте Select или Combobox. Для краткой подсказки без действий подходит Tooltip. В Popover.Trigger и Popover.Close передавайте по одной кнопке, которая принимает ref и обработчики событий.

## Варианты

Размещайте Header, Body и Footer непосредственно в Content. Заголовок задаёт доступное имя панели. Если заголовок отсутствует, пуст или состоит из графики без доступного имени, укажите `label`. Для короткого текста достаточно Content. Явный `label` имеет приоритет над заголовком. Каждую часть передавайте один раз. При использовании `Body` поместите всё основное содержимое внутрь него.

```tsx
<Popover>
  <Popover.Trigger>
    <Button>Детали встречи</Button>
  </Popover.Trigger>
  <Popover.Content>
    <Popover.Header>Переговорная «Север»</Popover.Header>
    <Popover.Body>14:30 – 15:00</Popover.Body>
    <Popover.Footer>
      <Popover.Close>
        <Button>Закрыть</Button>
      </Popover.Close>
    </Popover.Footer>
  </Popover.Content>
</Popover>
```

## Настройка

Для отдельной панели задайте сторону и выравнивание через `side` и `align`, ширину и предел высоты через `width` и `maxHeight`. У `Popover.Content` нет свойств `padding`, `className` и `style`.

У `Content` нет собственного padding. `--qrl-comp-popover-padding-x` задаёт единый боковой отступ Header, Body и Footer (12 px). `--qrl-comp-popover-scroll-inset` задаёт расстояние от полосы прокрутки до края панели (4 px). Для настройки боковых отступов публичного Popover используйте эти токены вместо `--qrl-comp-popup-surface-padding` и `--qrl-comp-popup-item-padding-x`. Произвольные дочерние элементы сохраняют собственную раскладку. Фон, цвет текста и радиус задают `--qrl-comp-popup-bg`, `--qrl-comp-popup-color` и `--qrl-comp-popup-surface-radius`.

## Поведение

### Положение панели

Выберите сторону и выравнивание относительно кнопки. У края окна панель может сменить сторону.

```tsx
<Popover>
  <Popover.Trigger>
    <Button>Детали встречи</Button>
  </Popover.Trigger>
  <Popover.Content label="Детали встречи" side="right" align="center">
    Переговорная «Север»
  </Popover.Content>
</Popover>
```

### Управление извне

Передайте open и обновляйте его в onOpenChange. Так приложение сможет закрыть панель и после собственного действия.

```tsx
const [open, setOpen] = useState(false)

return (
  <Popover open={open} onOpenChange={setOpen}>
    <Popover.Trigger>
      <Button>Детали встречи</Button>
    </Popover.Trigger>
    <Popover.Content label="Детали встречи">
      <Popover.Body>Переговорная «Север»</Popover.Body>
      <Popover.Footer>
        <Button onClick={() => setOpen(false)}>Закрыть</Button>
      </Popover.Footer>
    </Popover.Content>
  </Popover>
)
```

### Размеры и прокрутка

Ширину можно задать по содержимому, по кнопке или в пикселях. Высоту ограничивают `maxHeight`, `--qrl-comp-popup-surface-max-height` и доступное место в окне. При достижении самого строгого предела прокручивается Body. Если для заголовка, одной строки и кнопок не хватает места, прокручивается вся панель.

```tsx
<Popover>
  <Popover.Trigger>
    <Button>Расписание</Button>
  </Popover.Trigger>
  <Popover.Content width="trigger" maxHeight={184}>
    <Popover.Header>Свободное время</Popover.Header>
    <Popover.Body>
      {times.map(time => (
        <div key={time}>{time}</div>
      ))}
    </Popover.Body>
    <Popover.Footer>
      <Popover.Close>
        <Button>Закрыть</Button>
      </Popover.Close>
    </Popover.Footer>
  </Popover.Content>
</Popover>
```

### Длинный заголовок и действия

Заголовок переносится на несколько строк. Если действия не помещаются рядом, кнопки встают друг под другом. Подпись переносится внутри кнопки, когда ей тесно даже на отдельной строке.

```tsx
<Popover.Content width={220} maxHeight={240}>
  <Popover.Header>
    Изменить название еженедельной встречи команды
  </Popover.Header>
  <Popover.Body>
    <TextField label="Название" value={draft} onValueChange={setDraft} />
  </Popover.Body>
  <Popover.Footer>
    <Popover.Close>
      <Button variant="ghost">Отменить изменения</Button>
    </Popover.Close>
    <Button onClick={save}>Сохранить для всех будущих встреч</Button>
  </Popover.Footer>
</Popover.Content>
```

### Форма в панели

При появлении или исчезновении Header и Footer поле в Body сохраняет ввод, выделение и фокус. Оставляйте само поле на прежнем месте с тем же ключом.

Поместите поля в Body, а кнопки в Footer. В этом примере «Сохранить» меняет название встречи. «Отменить» закрывает панель без сохранения. Если название изменено и фокус в поле, первое нажатие Escape отменяет правку, второе закрывает панель.

```tsx
<Popover open={open} onOpenChange={handleOpenChange}>
  <Popover.Trigger>
    <Button>Изменить встречу</Button>
  </Popover.Trigger>
  <Popover.Content width={280}>
    <Popover.Header>Изменить встречу</Popover.Header>
    <Popover.Body>
      <TextField
        label="Название встречи"
        value={draft}
        onValueChange={setDraft}
      />
    </Popover.Body>
    <Popover.Footer>
      <Popover.Close>
        <Button variant="ghost">Отменить</Button>
      </Popover.Close>
      <Button disabled={!draft.trim()} onClick={save}>
        Сохранить
      </Button>
    </Popover.Footer>
  </Popover.Content>
</Popover>
```

### Вложенные панели

Задайте каждой панели своё доступное имя. Escape закрывает ближайшую панель и возвращает фокус на открывшую её кнопку.

```tsx
<Popover>
  <Popover.Trigger>
    <Button>Детали встречи</Button>
  </Popover.Trigger>
  <Popover.Content label="Детали встречи">
    Переговорная «Север»
    <Popover>
      <Popover.Trigger>
        <Button>Как пройти</Button>
      </Popover.Trigger>
      <Popover.Content label="Как пройти" side="right">
        Третий этаж, напротив лифта.
      </Popover.Content>
    </Popover>
  </Popover.Content>
</Popover>
```

### Возврат фокуса

Если кнопка открытия целиком вышла из видимой области, панель запрашивает закрытие. В управляемом режиме обновите `open` в `onOpenChange`. Пока кнопка скрыта, повторного запроса из-за прокрутки не будет. Оставшийся в панели фокус переходит в область прокрутки, позиция чтения сохраняется.

Если при закрытии видимая кнопка недоступна, фокус получает следующий доступный контрол в том же контейнере. Если его нет, используется предыдущий, затем сам контейнер. Если пользователь уже выбрал другой контрол, фокус остаётся там.

```tsx
function Booking({ slots }: { slots: string[] }) {
  const [booked, setBooked] = useState(false)
  return (
    <div
      role="region"
      aria-label="Расписание"
      tabIndex={0}
      style={{ maxHeight: 136, overflow: 'auto' }}
    >
      <Popover>
        <Popover.Trigger>
          <Button disabled={booked}>Детали встречи</Button>
        </Popover.Trigger>
        <Popover.Content label="Встреча">
          <Popover.Close>
            <Button onClick={() => setBooked(true)}>Назначить встречу</Button>
          </Popover.Close>
        </Popover.Content>
      </Popover>
      <Button onClick={() => setBooked(false)}>Сбросить пример</Button>
      {slots.map(time => (
        <p key={time}>{time}</p>
      ))}
    </div>
  )
}
```

[Решение о фокусе и размерах](../../decisions/0371-popover-continuity.md) · [Истории](../../../apps/storybook-ui/stories/UI.Popover.stories.tsx) · [Решение](../../decisions/0324-public-popover.md)

## API

[Свойства Popover и значения по умолчанию](https://quarelle.github.io/ru/api/ui/variables/popover/#props)
