# 0461. Границы типов кнопки и тела плагина

- **Слой:** L1 и L3, публичные типы ядра и контракт авторов плагинов. Граница экспорта определяет доступные приложению типы.

Статус — принято. Уточняет [ADR 0173](0173-body-channel-for-plugin-authors.md) и [ADR 0113](0113-documentation-site.md).

[Инвентаризация](../research/core-public-types.md) выявила два типа UI Kit, шесть пар имён и внутреннюю запись клавиатурного канала. Как и в [MUI X](https://mui.com/x/common-concepts/custom-components/), тип отдельной роли можно получить из публичного типа компонента. Для расширений сохраняем явный контракт автора, как в [TanStack Table](https://tanstack.com/table/v8/docs/guide/custom-features).

Из корневых входов core и монолита убраны девять имён. Импорты в приложениях нужно обновить. Поведение компонентов и обработчиков сохраняется.

## Кнопка

Используйте ButtonProps из @tessera-grid/ui. Если нужна только одна ветвь, выбирайте её по href. Для собственной кнопки таблицы типы UI Kit не требуются.

```ts
import type { ButtonProps } from '@tessera-grid/ui'

type ActionButtonProps = Extract<ButtonProps, { href?: never }>
type LinkProps = Extract<ButtonProps, { href: string }>
```

## Тело плагина

| Старый импорт           | Новый импорт из @tessera-grid/core |
| ----------------------- | ---------------------------------- |
| BodyEvents              | PluginBodyEvents                   |
| BodyEventTarget         | PluginBodyEventTarget              |
| RootContributionContext | PluginRootContext                  |
| RootHookProps           | PluginRootHookProps                |
| NavigationKeyEvent      | PluginKeyEvent                     |
| NavigationKeyContext    | PluginKeyContext                   |
| NavigationKeys          | PluginKeysBody                     |

В definePlugin передавайте обработчики в body.keys. Поле id задаётся на уровне плагина. Если собственный реестр хранит id вместе с обработчиками, тип записи можно выразить как `PluginKeysBody & { id: string }`. Внутри ядра NavigationKeys расширяет публичный контракт этим полем. Обратной зависимости от внутреннего типа нет.

Проверка архивов должна отклонять все девять старых импортов и проверять типы событий, контекстов, вкладов клавиатуры и обе ветви ButtonProps.
