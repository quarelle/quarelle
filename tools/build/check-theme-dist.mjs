// Инварианты собранной темы (ADR 0018 T-R10 / ADR 0019). Запускать ПОСЛЕ
// `pnpm run build` — проверяет файлы CSS в `dist`, которые обычные
// (браузерные, по исходникам) тесты не видят. Ровно эти проверки поймали бы
// баг, ушедший в прод: хеширование классов темы CSS-модулями.
//
// TI-01 слой шиппится с рабочими (не захешированными) классами
// TI-02 нет прежних префиксов переменных и селекторов
// TI-03 нет засорения глобала дженерик-именами shadcn
// TI-04 все три уровня токенов присутствуют
// TI-11 нет глобального сброса и служебных переменных Tailwind

import { readBuiltCss } from './read-built-css.mjs'
const css = readBuiltCss()

const fails = []
const check = (id, ok, msg) => {
  if (!ok) fails.push(`${id}: ${msg}`)
}

// TI-01 — литеральный якорь темы присутствует и НЕ захеширован CSS-модулем.
check(
  'TI-01',
  css.includes(':where(.qrl-theme,.data-grid-theme)'),
  'нет литерального `:where(.qrl-theme,.data-grid-theme)` (слой темы не шиппится / переименован)',
)
check(
  'TI-01',
  !/_(?:data-grid|qrl)-theme_/.test(css),
  'найден захешированный `_data-grid-theme_` — тему затянуло в CSS-модуль (верни глобальный импорт theme.css)',
)

// TI-02 — старый префикс токенов вычищен.
for (const prefix of ['--data-grid-', 'tsr-']) {
  check('TI-02', !css.includes(prefix), `остался старый префикс ${prefix}`)
}

// TI-03 — грид НЕ определяет дженерик-токены shadcn в глобале (только читает
// их через var). Ищем определения `--<name>:`, а не чтения `var(--<name>,`.
for (const name of [
  'foreground',
  'background',
  'card',
  'muted',
  'primary',
  'border',
  'ring',
  'destructive',
  'info',
]) {
  check(
    'TI-03',
    !new RegExp(`--${name}\\s*:`).test(css),
    `грид определяет дженерик-токен --${name} в глобале (засоряет чужой фреймворк)`,
  )
}

// TI-04 — все три уровня в бандле.
for (const tier of ['--qrl-ref-', '--qrl-sys-', '--qrl-comp-']) {
  check('TI-04', css.includes(tier), `в бандле нет уровня ${tier}*`)
}

// TI-11 — библиотека не меняет страницу приложения: ни сброса вне корня темы, ни словаря Tailwind.
for (const [marker, what] of [
  ['html,:host', 'сброс Tailwind на всю страницу'],
  ['--default-font-family', 'переменные сброса Tailwind'],
  ['--tw-', 'служебные переменные Tailwind'],
  ['@layer utilities', 'слой утилит Tailwind'],
]) {
  check('TI-11', !css.includes(marker), `в бандле ${what}: \`${marker}\``)
}

if (fails.length) {
  console.error(
    '[check-theme-dist] ПРОВАЛ инвариантов темы:\n  ' + fails.join('\n  '),
  )
  process.exit(1)
}
console.log('[check-theme-dist] OK — TI-01…TI-04 и TI-11 зелёные (CSS в dist).')
