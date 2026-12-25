import { ui } from './ui.ts'
import { core } from './core.ts'
import { plugins } from './plugins.ts'

export const groups: Record<string, string> = {
  'API reference': 'Справочник API',
  Overview: 'Обзор',
  Modules: 'Модули',
  Interfaces: 'Интерфейсы',
  Variables: 'Переменные',
  Functions: 'Функции',
  'Type Aliases': 'Псевдонимы типов',
  Properties: 'Свойства',
  Methods: 'Методы',
}

export const tags: Record<string, string> = {
  "`'en'` without a provider": "`'en'` без провайдера",
  'For a permanently visible inline button use `revealOnHover: false`. This predicate still applies when `revealOnHover` is omitted.':
    'Чтобы кнопка в строке всегда была видна, укажите `revealOnHover: false`. Если `revealOnHover` не задано, предикат продолжает действовать.',
  'In v9 rendering goes through `FlexRender`; use `component`.':
    'В версии 9 отображением управляет `FlexRender`. Используйте `component`.',
  'Use conditional rendering inside `component`.':
    'Используйте условный рендеринг внутри `component`.',
  'Use `open` with `onOpenChange`.':
    'Используйте `open` вместе с `onOpenChange`.',
}

export const descriptions = {
  core: {
    ...core,
    'Extra CSS class on the grid wrapper (the one with `.data-grid-theme`).':
      'Дополнительный CSS-класс контейнера таблицы с классом `.data-grid-theme`.',
    "Theme (ADR 0090): 'auto' follows `.dark` on an ancestor, 'light' and 'dark' are fixed.":
      "Тема (ADR 0090). В режиме 'auto' определяется классом `.dark` у предка. Режимы 'light' и 'dark' задают тему явно.",
    'Component adapters scoped to this grid and its portals.':
      'Адаптеры компонентов для этой таблицы и её порталов.',
    "Increased contrast (ADR 0088): 'auto' follows the system setting prefers-contrast: more, 'more' — always, 'standard' — never.":
      "Повышенная контрастность (ADR 0088). В режиме 'auto' учитывается системная настройка prefers-contrast: more, в режиме 'more' контрастность всегда повышена, в режиме 'standard' всегда обычная.",
    'number — height in px; string — in percent (50%, 100%); auto — a flexbox container with flex: 1.':
      'Число задаёт высоту в пикселях, строка — в процентах (50%, 100%). При auto используется flex-контейнер с flex: 1.',
    "Overrides the table's icons.": 'Заменяет иконки таблицы.',
    'Table labels: a template string with `{name}` or a function; word forms use `<key>_<form>` keys (ADR 0132).':
      'Подписи таблицы задаются шаблоном с `{name}` или функцией. Для форм слова используются ключи `<key>_<form>` (ADR 0132).',
    'number — max height in px; string — in percent.':
      'Максимальная высота. Число задаёт пиксели, строка — проценты.',
    'Open product shortcut help instead of the built-in sheet. Restore focus when it closes.':
      'Открывает справку приложения по сочетаниям клавиш вместо встроенной панели. При закрытии восстановите фокус.',
    'Mount floating controls in this element or ref inside the app theme and outside the scroll area.':
      'Элемент или ссылка на него для размещения всплывающих элементов внутри темы приложения за пределами области прокрутки.',
    'Replace the automatic status bar layout. Receives the current table. Hidden when enableStatusBar is false.':
      'Заменяет стандартную строку состояния. Получает текущую таблицу. При enableStatusBar равном false строка скрыта.',
    'Custom empty-table stubs by reason (ADR 0123): `noData`, `noColumns`, `columnsHidden`, `filtered`, `loadError` and plugin reasons — a node or a function of `{ action, error }`. The grid decides which stub to show.':
      'Заглушки пустой таблицы для `noData`, `noColumns`, `columnsHidden`, `filtered`, `loadError` и причин, заданных плагинами (ADR 0123). Передайте узел или функцию от `{ action, error }`. Таблица сама выбирает заглушку.',
    'Wrapper styles. Only theme token overrides also apply to built-in portals.':
      'Стили контейнера. Встроенные порталы наследуют только переопределённые токены темы.',
    'The table instance returned by useCreateTable.':
      'Экземпляр таблицы, который возвращает useCreateTable.',
    'Theme classes applied to this grid and its floating controls. Use className for layout.':
      'Классы темы для таблицы и её всплывающих элементов. Для компоновки используйте className.',
    'Replace the automatic toolbar layout. Receives the current table. Hidden when enableToolbar is false.':
      'Заменяет стандартную панель инструментов. Получает текущую таблицу. При enableToolbar равном false панель скрыта.',
    'Declare plugin options first, then pass a DefinePluginConfig to infer features, hooks and local state. The resulting factory returns a TablePlugin.':
      'Сначала объявите параметры плагина, затем передайте DefinePluginConfig, чтобы TypeScript вывел типы возможностей, хуков и локального состояния. Полученная фабрика возвращает TablePlugin.',
  },
  plugins: {
    ...plugins,
    'Column filters set by the application; without it the grid keeps the slice.':
      'Фильтры колонок, заданные приложением. Если их не передать, таблица сама хранит состояние фильтров.',
    'Delay before applying input in the filter panel, ms (200 by default).':
      'Задержка перед применением введённого значения в панели фильтров, в миллисекундах. По умолчанию 200.',
    '`false` disables the plugin: column filters are not applied.':
      'При `false` плагин отключён и фильтры колонок не применяются.',
    '"Showing N of M" in the automatic status bar while a filter is active (off by default).':
      'Показывает «Показано N из M» в стандартной строке состояния при активном фильтре. По умолчанию отключено.',
    'Initial value of the slice the grid owns.':
      'Начальное значение части состояния, которой управляет таблица.',
    'New slice value after each change from inside the grid.':
      'Новое значение этой части состояния после каждого изменения внутри таблицы.',
    'Business callback: the user changed column filters (after the debounce). With filters on the server (`dataMode`, ADR 0169) — a promise of the data request: the grid waits, a rejection marks the filter (ADR 0116).':
      'Вызывается после изменения фильтров пользователем с учётом задержки. При серверной фильтрации (`dataMode`, ADR 0169) верните промис запроса. Таблица дождётся ответа и отметит фильтр при ошибке (ADR 0116).',
  },
  ui: {
    ...ui,
    'Edit a number without silently dropping significant digits.':
      'Позволяет редактировать число без неявной потери значащих цифр.',
  },
} as const
