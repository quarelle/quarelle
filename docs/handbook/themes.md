# Themes

**In short:** the table takes its colours from CSS variables with zero specificity, so any rule of the app wins. It follows the light or dark mode of the page, looks right without any setup, and carries its theme into menus and tooltips.

## The problem

A table arrives in a product that already has colours, fonts and perhaps a dark mode. The app may want to change one shade, connect its whole palette, or keep one dark table on a light page. All of this should work with ordinary CSS.

Parts of the table make this harder. Menus and tooltips are drawn at the end of the page, outside the table, and don't inherit its variables. Rows change their background smoothly on hover, and the same transition starts when the theme changes.

## What we decided and why

**Any rule of the app wins.** Our defaults are declared through `:where()`, which gives them no specificity. An app can set a variable in a CSS rule for all tables or in `style` for one table, and never needs `!important`.

**Defaults come from shadcn and Tailwind.** Many React apps already have the variables of a shadcn theme, and our roles read them. Without them, the fallback values are those of the standard shadcn theme. Roles that shadcn doesn't have, such as success, use the Tailwind scale. An exception is allowed only for contrast, and its reason is written down.

**Two roles don't follow the app's palette.** The standard shadcn focus ring is too pale on white: 2.58:1, and accessibility rules ask for 3:1. We make the ring from the text colour. Unsaved changes also have a colour of their own, because a typical warning colour is too bright under a digit. The cost is that the ring ignores the brand colour. An app can change both through our variables, `--qrl-sys-ring` and `--qrl-sys-unsaved`.

**The table follows the page.** `colorMode` is `auto` by default: with a `.dark` class on any parent, the table is dark. The system setting alone changes nothing, because shadcn apps switch by this class. `light` and `dark` set the mode for one table, whatever is around it. A light table inside a dark area uses our light fallback colours, since the app's light values can't be reached from there.

**The theme changes in one frame.** The table notices the change before the page is painted and turns its transitions off for a moment. To do this, it puts a short-lived attribute on the `<html>` element. Hover stays smooth the rest of the time.

**Menus have the theme of their table.** They receive its mode, its `themeClassName` and the theme variables from its `style`. An ordinary `className` stays on the table, because layout rules would move a menu. If variables are defined only on a part of the page, the app passes a `portalContainer` inside that part.

**Browser parts follow too.** The table sets `color-scheme`, so native scrollbars and time inputs aren't white in a dark table.

**Styles load with the components.** An app doesn't import a CSS file for the ordinary build. Importing only a provider or a hook adds no styles. The full set of variables loads at once with the first visible component. Loading them in parts saves bytes, but a late part could change the size of a button that is already on the screen.

**The names of variables are typed.** `GridThemeTokens` and `UiThemeTokens` are generated from the CSS, so the editor suggests names and catches a typo. The browser still checks the values.

### What we rejected

- **Copying `className` to menus.** It would bring the table's layout with it.
- **Copying computed values when a menu opens.** They become old when the theme changes under an open menu.
- **Rewriting every transition so that it ignores the theme.** One forgotten component would bring the flash back.
- **Injecting styles with JavaScript.** It makes server rendering, security policies and the order of styles harder.

## What we changed our mind about

- **Variables were set in the `style` of the table.** An inline style beats almost any rule, so the documented way to change them didn't work.
- **Dark mode depended on the app's palette.** It worked in our Storybook and nowhere else, because only Storybook loaded those colours. Now the package has both palettes, and a check reads the built CSS.
- **`light` was the default and did nothing.** Under a dark parent, such a table was dark. The name now does what it says, and `auto` is the default.
- **Storybook had a palette of its own.** We saw colours that no user would get. It now uses the standard shadcn theme.

## When the palette is mixed

An app may declare its dark colours only for `html.dark`. A table with `colorMode="dark"` on a light page then gets a mix: dark fallbacks and light app colours. In development, the table compares its background with its text and warns once. The fix is to declare the palette on `.dark`.

## Rules

| Rule                                                        | Checked by                                                                                                        |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| A value from the app wins over the default                  | [Theming tests](../../apps/storybook-grid/stories/__tests__/visual/theming.test.tsx), TH3 and TH4                 |
| The table sets its own text and background colours          | [Theming tests](../../apps/storybook-grid/stories/__tests__/visual/theming.test.tsx), TH10 and TH11               |
| All parts change colour in the same frame                   | [Theme source tests](../../apps/storybook-grid/stories/__tests__/visual/theme-source.test.tsx), TM1, TM2 and TM13 |
| Menus and tooltips have the theme of their table            | [Theme source tests](../../apps/storybook-grid/stories/__tests__/visual/theme-source.test.tsx), TM7 and TM14      |
| One table's palette doesn't change its neighbour            | [Theme source tests](../../apps/storybook-grid/stories/__tests__/visual/theme-source.test.tsx), DCMP27            |
| Raw colours equal Tailwind's, and fallbacks equal shadcn's  | [Palette tests](../../tests/architecture/palette.test.ts), PN1 and PN2                                            |
| The focus ring has a contrast of at least 3:1               | [Role tests](../../apps/storybook-grid/stories/__tests__/visual/palette-roles.test.tsx), PN3                      |
| The built CSS keeps the public class names                  | `pnpm run check:theme`                                                                                            |
| The built packages bring their styles                       | `pnpm run check:styles`                                                                                           |
| Types of variables match the CSS                            | `pnpm run check:theme-tokens`                                                                                     |
| A new colour is a role with a value for both light and dark | Review                                                                                                            |

## Behaviour

The [theme source tests](../../apps/storybook-grid/stories/__tests__/visual/theme-source.test.tsx) cover each way to choose a mode. The levels of variables are described in [Principles and tokens](principles-and-tokens.md), and stronger contrast in [Accessibility](accessibility.md). For app developers there are the [customization guide](../../apps/docs/src/content/docs/customization/overview.mdx) and the [list of CSS variables](../../apps/docs/src/content/docs/customization/css-variables.mdx).

---

_Replaces 0018, 0090, 0191, 0256, 0410, 0454 and 0456._
