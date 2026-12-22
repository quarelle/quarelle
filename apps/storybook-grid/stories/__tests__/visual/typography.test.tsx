import { expect, test } from 'vitest'
import { render } from 'vitest-browser-react'
import {
  Alert,
  Bubble,
  Button,
  Checkbox,
  Field,
  FieldError,
  RadioGroup,
  SelectTrigger,
  Stub,
  Switch,
  Tag,
  TextArea,
  TextField,
  TextLink,
} from '@quarelle/ui'
import { DATA_GRID_THEME_CLASS } from '../../../../../libs/grid/rendering/src/theme'
import '../../../../../libs/ui/theme/src/theme.css'

const heading = { font: 'italic 700 22px/2 serif', letterSpacing: 3 }

test('TYP4: alert text is independent of page typography and cell size', async () => {
  const view = await render(
    <div style={heading}>
      <Alert title="Черновик" description="Виден только вам" />
    </div>,
  )
  const root = view.container.firstElementChild as HTMLElement
  const title = root.querySelector('[data-alert-text] [id]')!
  const description = root.querySelector('[data-alert-description]')!
  check(title, 13, 500, 19.5)
  check(description, 13, 400, 19.5)
  root.classList.add(DATA_GRID_THEME_CLASS)
  root.style.setProperty('--qrl-comp-cell-font-size', '22px')
  check(title, 13, 500, 19.5)
  check(description, 13, 400, 19.5)
  root.style.setProperty('--qrl-comp-alert-font-size', '16px')
  root.style.setProperty('--qrl-comp-text-line-height', '1.75')
  root.style.setProperty('--qrl-comp-text-font-weight', '450')
  root.style.setProperty('--qrl-comp-message-title-font-weight', '600')
  check(title, 16, 600, 28)
  check(description, 16, 450, 28)
})

test('TYP5: stub descriptions scale with their local size until overridden', async () => {
  const view = await render(
    <div style={heading}>
      <Stub title="Список пуст" description="Добавьте значение" />
      <Stub
        size="compact"
        title="Список пуст"
        description="Добавьте значение"
      />
    </div>,
  )
  const root = view.container.firstElementChild as HTMLElement
  const regular = root.querySelector('[data-size="default"] p + p')!
  const compact = root.querySelector('[data-size="compact"] p + p')!
  root.classList.add(DATA_GRID_THEME_CLASS)
  root.style.setProperty('--qrl-comp-stub-font-size', '28px')
  root.style.setProperty('--qrl-comp-popup-font-size', '26px')
  root.style.setProperty('--qrl-comp-message-title-font-weight', '600')
  check(regular.previousElementSibling!, 28, 600, 42)
  check(compact.previousElementSibling!, 26, 600, 39)
  check(regular, 26, 400, 39)
  check(compact, 24, 400, 36)
  root.style.setProperty('--qrl-comp-stub-description-font-size', '20px')
  check(regular, 20, 400, 30)
  check(compact, 24, 400, 36)
  root.style.setProperty(
    '--qrl-comp-stub-description-font-size-compact',
    '18px',
  )
  check(compact, 18, 400, 27)
})

function check(node: Element, size: number, weight: number, line: number) {
  const style = getComputedStyle(node)
  expect(style.fontSize, node.outerHTML).toBe(size + 'px')
  expect(style.fontWeight).toBe(String(weight))
  expect(style.lineHeight).toBe(line + 'px')
  expect(style.fontStyle).toBe('normal')
  expect(style.letterSpacing).toBe('normal')
  expect(style.fontFamily).not.toBe('serif')
}

test('TYP1: standalone controls resolve their role without the Storybook theme', async () => {
  const view = await render(
    <div style={heading}>
      <Button>Сохранить</Button>
      <Field aria-label="Имя" />
      <FieldError id="name-error">Ошибка</FieldError>
      <SelectTrigger>Язык</SelectTrigger>
      <Tag>Москва</Tag>
      <Bubble>15</Bubble>
      <Stub title="Список пуст" description="Добавьте значение" />
      <Stub
        size="compact"
        title="Список пуст"
        description="Добавьте значение"
      />
      <TextLink href="#help">Помощь</TextLink>
    </div>,
  )
  const root = view.container.firstElementChild!
  const find = (selector: string) => root.querySelector(selector)!
  check(find('button'), 13, 500, 16)
  check(find('input'), 13, 400, 19.5)
  check(find('#name-error'), 12, 400, 18)
  check(find('button:last-of-type'), 13, 400, 19.5)
  check(find('[data-tag]'), 12, 400, 18)
  check(find('[data-tag] + span'), 10, 600, 10)
  check(find('[data-size="default"] p'), 14, 500, 21)
  check(find('[data-size="default"] p + p'), 13, 400, 19.5)
  check(find('[data-size="compact"] p'), 13, 500, 19.5)
  check(find('[data-size="compact"] p + p'), 12, 400, 18)
  const link = getComputedStyle(find('a'))
  expect([
    link.fontSize,
    link.lineHeight,
    link.fontFamily,
    link.fontWeight,
  ]).toEqual(['22px', '44px', 'serif', '600'])
  expect(getComputedStyle(root).fontWeight).toBe('700')
})

test('TYP2: cell size and segment weight are independent of choices and inline links', async () => {
  const view = await render(
    <div className={DATA_GRID_THEME_CLASS}>
      <div style={heading}>
        <Checkbox checked>Подписаться</Checkbox>
        <RadioGroup aria-label="Канал">
          <RadioGroup.Item value="mail">Почта</RadioGroup.Item>
        </RadioGroup>
        <Switch>Напомнить</Switch>
        <TextLink variant="muted" href="#help">
          Помощь
        </TextLink>
      </div>
    </div>,
  )
  const host = view.container.firstElementChild as HTMLElement
  const labelNodes = ['Подписаться', 'Почта', 'Напомнить'].map(text =>
    Array.from(host.querySelectorAll('span,label'))
      .reverse()
      .find(el => el.textContent === text)!,
  )
  host.style.setProperty('--qrl-comp-cell-font-size', '22px')
  host.style.setProperty('--qrl-comp-segments-font-weight', '800')
  labelNodes.forEach((node, i) => check(node, 13, 400, i === 2 ? 18 : 16))
  const link = getComputedStyle(host.querySelector('a')!)
  expect(link.fontWeight).toBe('500')
  host.style.setProperty('--qrl-comp-choice-label-font-size', '26px')
  host.style.setProperty('--qrl-comp-link-muted-font-weight', '450')
  for (const node of labelNodes) {
    const style = getComputedStyle(node)
    expect(style.fontSize).toBe('26px')
    expect(parseFloat(style.lineHeight)).toBeCloseTo(31.2)
  }
  expect(link.fontWeight).toBe('450')
})

test('TYP3: field, measurement, caption and validation respect the closest theme', async () => {
  const view = await render(
    <div className={DATA_GRID_THEME_CLASS}>
      <div style={heading}>
        <TextField
          label="Имя"
          description="Подсказка"
          error="Ошибка"
          showCount
          defaultValue="Иван"
        />
        <TextArea autoSize label="Описание" defaultValue="Текст" />
        <Field aria-label="Вес" end="кг" />
      </div>
    </div>,
  )
  const host = view.container.firstElementChild as HTMLElement
  host.style.setProperty('--qrl-comp-font-family', 'monospace')
  host.style.setProperty('--qrl-comp-field-font-size', '16px')
  host.style.setProperty('--qrl-comp-caption-font-size', '14px')
  const nodes = host.querySelectorAll(
    'input,textarea,textarea + [aria-hidden],[data-field-frame]',
  )
  expect(nodes.length).toBeGreaterThanOrEqual(5)
  for (const node of nodes) {
    check(node, 16, 400, 24)
    expect(getComputedStyle(node).fontFamily).toBe('monospace')
  }
  const captions = host.querySelectorAll('label,[role=alert],span[id]')
  expect(captions.length).toBeGreaterThanOrEqual(5)
  for (const node of captions) check(node, 14, 400, 21)
})
