import { useState } from 'react'

// Storybook обновляет Controls асинхронно. Черновик остаётся локальным до подтверждения.
export function useFieldPlayground<T>(arg: T) {
  const [value, setValue] = useState(arg)
  const [previous, setPrevious] = useState(arg)
  if (previous !== arg) {
    setPrevious(arg)
    setValue(arg)
  }
  return { value, onValueChange: setValue }
}
