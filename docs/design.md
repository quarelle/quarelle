# Исторический образец Vercel Inspired

В [ADR 0018](decisions/0018-external-theming.md) этот файл служил примером внешнего оформления. [Исходный образец](https://github.com/quarelle/quarelle/blob/3fda4e565031f0866d949c34c9b152551a85c4d4/docs/design.md) описывал сайт Vercel. Его палитра устарела для Quarelle по [ADR 0191](decisions/0191-palette-on-shadcn-and-tailwind.md).

Для текущих задач выбирайте материал по назначению.

- [Брендбук](../brand/README.md) определяет знак, логотип и фирменные материалы Quarelle.
- [Стандарты UI Kit](ui-kit/README.md) определяют правила проектирования компонентов, включая [цвет и контраст](ui-kit/color.md).
- [Тема UI Kit](../libs/ui/theme/src/) и [тема таблицы](../libs/grid/rendering/src/gridTheme.css) содержат фактические значения токенов.
- [Design systems](../apps/storybook-grid/stories/Customization.DesignSystems.stories.tsx) показывает подключение другой дизайн-системы к таблице.
