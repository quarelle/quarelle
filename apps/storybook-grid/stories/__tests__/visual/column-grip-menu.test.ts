import { expect, onTestFinished, test } from 'vitest'

import { chooseGripItem } from '../../__mocks__/columnGrip'

// Таймер `openMenuBy` повторяет нажатие, пока не увидит меню. Выбор пункта закрывает меню
// раньше его следующей проверки, и без остановки таймер открывал бы меню снова.
test('выбор пункта в меню ручки ширины нажимает на ручку один раз', async () => {
  const root = document.createElement('div')
  root.innerHTML =
    '<div class="data-grid__head-cell" data-column-id="name"><button class="resize__handler--column"></button></div>'
  document.body.append(root)
  onTestFinished(() => root.remove())

  let opened = 0
  let chosen = 0
  root.querySelector('button')!.addEventListener('click', () => {
    opened++
    const menu = document.createElement('div')
    menu.setAttribute('role', 'menu')
    menu.setAttribute('data-open', '')
    menu.innerHTML = '<div role="menuitem" data-item-id="reset"></div>'
    menu.firstElementChild!.addEventListener('click', () => {
      chosen++
      menu.remove()
    })
    root.append(menu)
  })

  const step = { signal: new AbortController().signal, onLeave: () => {} }
  await chooseGripItem(root, step, 'name', 'reset')
  // Несколько проверок таймера: повторное открытие проявилось бы здесь.
  await new Promise(resolve => setTimeout(resolve, 300))

  expect({ opened, chosen }).toEqual({ opened: 1, chosen: 1 })
  expect(document.querySelector('[role="menu"]')).toBeNull()
})
