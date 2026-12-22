# Form

## Использование

Form проверяет поля перед отправкой и показывает ошибки под ними.

```tsx
import { Button, Form, TextField } from '@quarelle/ui'

;<Form
  onSubmit={event => {
    event.preventDefault()
    invite(new FormData(event.currentTarget))
  }}
>
  <TextField name="email" label="Электронная почта" type="email" required />
  <Button type="submit">Пригласить</Button>
  <Button type="reset" variant="ghost">
    Сбросить
  </Button>
</Form>
```

## Варианты

Если незавершённую форму можно сохранить, пропустите проверку только для черновика. Для выбора действия используйте кнопку, запустившую отправку.

```tsx
<Form
  onSubmit={event => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const button = (event.nativeEvent as SubmitEvent).submitter
    if (button?.hasAttribute('formnovalidate')) saveDraft(data)
    else invite(data)
  }}
>
  <TextField name="email" label="Электронная почта" type="email" required />
  <Button type="submit">Пригласить</Button>
  <Button type="submit" variant="ghost" formNoValidate>
    Сохранить черновик
  </Button>
</Form>
```

## Несколько ошибок

Фокус переходит к первому полю с ошибкой, которое может его принять. Скрытое обязательное поле по-прежнему может блокировать отправку. Если значение больше не требуется, задайте полю `disabled`. Когда первым пропущен выбор, фокус получает кнопка списка. Если в дате или времени пропущен сегмент, фокус переходит к нему. Пока поле проверяет доступность введённой даты, форма не отправляется. После проверки повторите отправку.

```tsx
<Form onSubmit={handleSubmit}>
  <Select<string>
    multiple
    required
    label="Команды"
    options={teams}
    value={selected}
    onValueChange={setSelected}
  />
  <TextField name="email" label="Электронная почта" type="email" required />
  <DateField
    label="Приглашение действует до"
    value={expires}
    onValueChange={setExpires}
  />
  <Button type="submit">Пригласить</Button>
</Form>
```

## Выбор одного варианта

[RadioGroup](RadioGroup.md) с `required` требует доступный выбранный пункт даже без `name`. Имя задаёт ключ в FormData. Ошибка относится ко всей группе. Сброс возвращает `defaultValue`, а при управлении через `value` решение о сбросе принимает приложение.

## Переключатели и флажки

У [Switch](Switch.md) с `required` форма проверяет включённое положение. Если настройка доступна только для чтения, требование сохраняется. `disabled` исключает переключатель из проверки и отправки. При сбросе Switch возвращается к `defaultChecked`. Управляемые Switch и [Checkbox](Checkbox.md) сохраняют `checked`, пока приложение не изменит его в `onReset`.

## Сброс перед отправкой

После `form.reset()` неуправляемые TextField, TextArea и CheckboxGroup сразу передают исходные значения в FormData. При вызове `form.requestSubmit()` в том же обработчике Form проверяет восстановленные значения. Вызов `preventDefault()` в `onReset` сохраняет текущий ввод. Если вы передаёте `value`, восстановите его в приложении.

## API

Поддерживаются атрибуты HTML-формы и ref на HTMLFormElement. Для программной отправки используйте requestSubmit(). Метод submit() обходит обработчик. Для проверки без перемещения фокуса используйте checkValidity().

| Свойство   | Назначение                                                |
| ---------- | --------------------------------------------------------- |
| children   | Поля и действия формы                                     |
| onSubmit   | Отправка после успешной проверки или её явного пропуска   |
| onReset    | Сброс управляемых значений приложением                    |
| noValidate | Пропуск проверки для всех действий. По умолчанию выключен |

Form проверяет ограничения HTML. Свойство `Field.invalid` и сообщение `FieldError` сами по себе не блокируют отправку. Для собственной проверки передайте текст ошибки в `input.setCustomValidity(message)` и очистите его через `input.setCustomValidity('')` после исправления. Для собственных контролов обеспечьте вывод сообщения и участие в проверке. При использовании обычного HTML-инпута без встроенного сообщения предусмотрите текст ошибки в приложении. Если нужны стандартные сообщения браузера, используйте обычный элемент form. За серверную проверку и ожидание ответа отвечает приложение.

[Истории](../../../apps/storybook-ui/stories/UI.Form.stories.tsx) · [Решение и проверки](../../decisions/0362-form-validation.md)
