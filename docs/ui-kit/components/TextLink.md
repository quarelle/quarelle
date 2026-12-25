# TextLink

## Использование

Текстовая ссылка позволяет перейти из текста к связанной странице, документу или разделу.

```tsx
import { TextLink } from '@quarelle/ui'

export function LicenseNote() {
  return (
    <p>
      Программа распространяется по{' '}
      <TextLink href="https://opensource.org/license/mit">
        лицензии MIT
      </TextLink>
      .
    </p>
  )
}
```

TextLink передаёт атрибуты и `ref` элементу `<a>`. Переходом управляет браузер.
Для открытия документа обработчик `onClick` не нужен.

## Варианты

Default выделяет ссылку среди обычного текста. Muted подходит для ссылок, которые легко распознать по расположению, например в навигационном блоке.

```tsx
<>
  <TextLink
    href="https://opensource.org/license/mit"
    target="_blank"
    rel="noopener"
  >
    Лицензия MIT
  </TextLink>
  <TextLink
    variant="muted"
    href="https://opensource.org/license/mit"
    target="_blank"
    rel="noopener"
  >
    Лицензия MIT
  </TextLink>
</>
```

## Поведение

### Длинное название и адрес

Сохраняйте название ссылки целиком. В узком абзаце оно переносится по словам. Если адрес или имя файла шире строки, перенос возможен и внутри него. При переходе по Tab подчёркиваются все строки одной ссылки.

```tsx
<p>
  См.{' '}
  <TextLink href="https://opensource.org/license/mit">
    условия использования программы по лицензии MIT
  </TextLink>
  .
</p>
```

### Группа ссылок

Объединяйте ссылки с общей задачей в `nav` и дайте группе доступное имя. Подпись каждой ссылки должна объяснять, куда она ведёт.

```tsx
<nav aria-label="Лицензии">
  <TextLink variant="muted" href="https://opensource.org/licenses">
    Все лицензии
  </TextLink>
  <TextLink variant="muted" href="https://opensource.org/license/mit">
    Лицензия MIT
  </TextLink>
</nav>
```

## Доступность

### Наведение и фокус с клавиатуры

При наведении меняется цвет ссылки. При уменьшенном движении цвет меняется сразу. Tab и Shift+Tab перемещают фокус между ссылками. Ссылка в фокусе подчёркнута линией толщиной 2 px с отступом 3 px. Enter открывает ссылку. Если переход откроет новую вкладку, предупредите об этом в подписи.

```tsx
<TextLink
  variant="muted"
  href="https://opensource.org/license/mit"
  target="_blank"
  rel="noopener"
>
  Лицензия MIT (в новой вкладке)
</TextLink>
```

## Как изменить и проверить

- В [Label overflow](../../../apps/storybook-ui/stories/UI.TextLink.stories.tsx) проверьте перенос фразы и адреса при 200 px, переход по Tab и отсутствие горизонтальной прокрутки по [Long text and narrow spaces](../../handbook/long-text-and-narrow-spaces.md).

Ссылка сохраняет гарнитуру, кегль и высоту строки абзаца. Насыщенность задают `--qrl-comp-link-font-weight` для Default и `--qrl-comp-link-muted-font-weight` для Muted. См. [миграцию темы](../reference/typography.md#миграция-темы).

- [TextLink.tsx](../../../libs/ui/text-link/src/TextLink.tsx) и [стили](../../../libs/ui/text-link/src/TextLink.module.css) следуют [Buttons and feedback](../../handbook/buttons-and-feedback.md). Сайт применяет те же стили к статическим ссылкам [статей](../../../apps/docs/src/components/MarkdownContent.astro) и [футера](../../../apps/docs/src/components/Footer.astro).
- Обычная ссылка использует `--qrl-comp-link-color` и `--qrl-comp-link-hover-color`. Для приглушённой ссылки проверьте `--qrl-comp-link-muted-color` и `--qrl-comp-segments-selected-color`. Сохраните видимость подчёркивания при фокусе в обеих темах.
- В [UI.TextLink.stories.tsx](../../../apps/storybook-ui/stories/UI.TextLink.stories.tsx) измените в Playground подпись, адрес и оформление. В Variants сравните Default и Muted отдельно и внутри одного предложения. Проверьте обе ссылки при наведении и переходе по Tab и Shift+Tab. Проверьте адрес и открытие в новой вкладке.

## API

[Свойства TextLink и значения по умолчанию](https://quarelle.github.io/ru/api/ui/variables/textlink/#props)
