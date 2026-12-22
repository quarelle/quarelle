import { useState } from 'react'
import { TextField, type TextFieldProps } from '@quarelle/ui'
import { useStoryLocale } from '../../../../examples/storybook/shared/__mocks__/storyLocale'
export function useCopy() {
  return useStoryLocale() === 'ru'
    ? {
        label: 'Имя профиля',
        email: 'Электронная почта',
        website: 'Сайт',
        phone: 'Телефон',
        password: 'Пароль',
        code: 'Почтовый индекс',
        contact: 'На этот адрес придёт приглашение.',
        minimum: 'Минимум 3 символа.',
        description: 'Это имя увидят другие участники.',
        initial: 'Марина',
        error: 'Уберите @ из имени профиля.',
        placeholder: 'Введите имя',
        amount: 'Количество мест',
        seats: 'Укажите от 1 до 20 мест.',
        value: 'Сейчас в поле',
        saved: 'Подтверждено',
        sent: 'Отправлено',
        submit: 'Сохранить',
        reset: 'Сбросить',
        long: 'Марина Александровна Константинопольская',
        normal: 'Обычное',
        invalid: 'Ошибка',
        readonly: 'Только чтение',
        disabled: 'Недоступно',
        restore: 'Загрузить другое имя',
        other: 'Ирина',
      }
    : {
        label: 'Profile name',
        email: 'Email',
        website: 'Website',
        phone: 'Phone',
        password: 'Password',
        code: 'Postal code',
        contact: 'The invitation will be sent to this address.',
        minimum: 'At least 3 characters.',
        description: 'Other members will see this name.',
        initial: 'Marina',
        error: 'Remove @ from the profile name.',
        placeholder: 'Enter a name',
        amount: 'Seats',
        seats: 'Choose between 1 and 20 seats.',
        value: 'Current value',
        saved: 'Committed',
        sent: 'Submitted',
        submit: 'Save',
        reset: 'Reset',
        long: 'Marina Alexandra Montgomery-Wellington',
        normal: 'Default',
        invalid: 'Invalid',
        readonly: 'Read only',
        disabled: 'Disabled',
        restore: 'Load another name',
        other: 'Irene',
      }
}
export function Profile({
  defaultValue,
  ...props
}: Omit<TextFieldProps, 'value' | 'error' | 'onValueChange'>) {
  const copy = useCopy()
  const [value, setValue] = useState(defaultValue ?? copy.initial)
  return (
    <TextField
      lang={useStoryLocale()}
      {...props}
      value={value}
      onValueChange={setValue}
      error={value.includes('@') ? copy.error : undefined}
    />
  )
}
