# What Quarelle is and isn't

**In short:** Quarelle is a ready-to-use table for React that you can take apart. You get a working interface on day one, and you can replace any part of it later without giving up the rest.

## The problem

Quarelle began with tables for customer management software: many columns, many rows, and every product asking for something different. The options we had each failed in one way.

- **Styled table kits**, such as Material React Table, bring their own components and look.
- **AG Grid** is powerful, but the license cost more than we could pay.
- **Canvas tables** draw very fast. A canvas has no page elements, so ordinary React components can't live inside a cell, and flexibility takes far more work.
- **Headless libraries** give you the logic and leave the whole interface to you.

We wanted the freedom of a headless library and the convenience of a finished table.

## What we decided and why

**The table works out of the box.** An app describes its columns, passes its data and lists the features it wants. Buttons, menus, keyboard support, loading and error states come with them.

**Cells are ordinary React.** Rows and cells are page elements, so any component, style or test tool works inside them. The price is speed. Every cell costs more than a rectangle on a canvas, so we draw only the rows and columns near the visible area.

**Features are optional.** Sorting, editing or export exist only when the app adds their plugin. Code that isn't used can be left out of the app's bundle.

**The interface can be replaced.** An app can change colours, icons, texts and whole components. The table keeps the behaviour, and the app supplies the look.

**The UI Kit stands alone.** The fields, buttons and menus inside the table are also a separate package. An app can use them on a page without a table, so its filters and its forms look the same.

**Controls come bundled.** The kit is built on Base UI and styled with CSS Modules. We ship both inside our packages, so the app installs only React, TanStack Table and Quarelle. This makes our packages larger, but nobody has to match the versions of a dozen small libraries.

**Everything is free.** All packages use the MIT license. There is no paid edition with the good parts.

### What Quarelle isn't

| It isn't                        | What that means for you                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------------------------ |
| A spreadsheet                   | You can select ranges, paste from Excel and undo, but there are no formulas                      |
| A data library                  | The app talks to its server. The table says what it needs and shows what came back               |
| A design system for a whole app | The UI Kit covers what a table and its forms need                                                |
| Available outside React         | React 18 and 19 are supported, and there are no versions for other frameworks                    |
| Complete                        | Pivot tables, charts and right-to-left layout don't exist yet                                    |
| Rendered in full on the server  | Server rendering works, but it sends the table's frame. Cells appear when the browser takes over |

Some of these may change. The [roadmap](../roadmap.md) lists what we are considering.

### What we rejected

- **Drawing on a canvas.** It wins the race for raw speed and loses what we wanted most: cells that are easy to extend.
- **Asking the app to install our control libraries.** It would save some size and make every update a puzzle.
- **Utility classes for styling our components.** They would tie the app to our styling tool. Plain CSS works in any project.

## What we changed our mind about

**Two ways of styling.** We first used Tailwind for controls and CSS Modules for the table. Contributors had to know which world they were in, and merging classes cost time on every render. Now everything uses CSS Modules. Tailwind remains only in our Storybook.

**One big package.** Quarelle was a single package at first. The next chapters explain why it became three.

## Rules

| Rule                                                                     | Checked by                                                |
| ------------------------------------------------------------------------ | --------------------------------------------------------- |
| An installed package works in a clean app, without our source code       | [Archive check](../../tests/consumers/check-archives.mjs) |
| The UI Kit loads without the table                                       | [UI Kit check](../../tests/consumers/check-ui-kit.mjs)    |
| Library components don't use Tailwind classes                            | Review                                                    |
| Compare a new feature with other tables before choosing how it behaves   | Review                                                    |
| A dependency is bundled unless the app must share one copy of it with us | Review                                                    |

## Behaviour

The [introduction](../../apps/docs/src/content/docs/getting-started/introduction.mdx) and [quick start](../../apps/docs/src/content/docs/getting-started/quick-start.mdx) show how to use the table. Exact library versions are in the package manifests, starting with the [core package](../../packages/core/package.json).

---

_Replaces 0003._
