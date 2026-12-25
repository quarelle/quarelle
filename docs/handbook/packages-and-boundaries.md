# Packages and boundaries

**In short:** apps install three packages: the table, its plugins and the UI Kit. Inside, the code is split much more finely, and tools check which part may use which.

## The problem

"Can I use only the part I need?" is really two questions.

1. What gets **installed**? That depends on packages and their dependencies.
2. What reaches the **browser**? That depends on how the code is written and bundled.

We once treated them as one. The table without plugins carried all the drag and drop code into the browser, although the feature was off. Nothing warned us, because each import had looked reasonable on its own.

## What we decided and why

**Three packages for apps.**

| Package             | What you get                                       | Needs    |
| ------------------- | -------------------------------------------------- | -------- |
| `@quarelle/core`    | The table, with the means to extend it             | —        |
| `@quarelle/plugins` | Sorting, filtering, editing, export and the others | The core |
| `@quarelle/ui`      | Fields, buttons and menus for any page             | —        |

All of them expect React. The table also needs TanStack Table.

**Two packages for us.** `core-runtime` holds what the table and the kit share. `plugins-runtime` holds what the plugins and the kit share, such as the calendar. They install automatically, and apps shouldn't import them. Shared code must exist once: two copies of a React context mean that a setting made in one is invisible in the other. Keeping the second package apart means that a plain table doesn't install a calendar.

**One version for all five.** They are released together and refer to each other by exact version. You never have to work out which plugin version fits which table.

**All plugins in one package.** Installing one plugin installs them all, but only the ones you use reach the browser. We compared this with a package per plugin. That would mean 34 packages. It saved 393 KB of download for an app that only sorts, and 25 bytes in the browser.

**The core never imports a plugin.** This direction keeps the table light. If the core needs something from a feature, the core offers a place to plug in, and the feature uses it. Without plugins, no plugin code may appear in the bundle, and its size has a budget.

**The UI Kit knows nothing about tables.** The table uses the kit, never the other way round.

**One module format.** We ship modern JavaScript modules (ESM) only. Node 22.12 and later can load them from older code too. Shipping two formats created two copies of every context and almost doubled the archives.

**Styles come with the components.** Importing a component also brings its CSS. There is no separate style file to forget. The app's build tool must understand CSS imports.

**Names carry one prefix.** CSS variables start with `--qrl-`, and our attributes with `data-qrl-`. In TypeScript, `Table` means the model, `DataGrid` the React component, and `Grid` is added only where the name would be unclear.

**We publish few types.** An app can derive most types from the ones we already export, for example the props of a button. A type we publish is a promise, so internal helpers stay internal.

### Where new code goes

Keep code next to the feature that uses it. Move it to a shared place when a second, independent feature needs it, and move only the part they share. "It might be useful" isn't a reason, and neither is a folder called `utils`. The [ownership standard](../architecture/package-ownership.md) describes the choice step by step.

### What we rejected

- **A package for every plugin.** Many packages to install and update, for almost no gain in the browser.
- **One shared internal package.** The table would install the calendar.
- **Checking boundaries only by folder names.** A folder rule can't say why an exception exists, and exceptions are where the problems start.

## What we changed our mind about

**One package with several entries.** We began with a single package. Entries can keep code out of the browser, but installing it still brought every dependency. We split it and removed the old package without aliases, since nothing had been released.

**A separate package for drag and drop.** It kept its library away from people who only sort. They already didn't get it in the browser, and everyone else had to discover a second package. It moved back to the plugins.

**One full style file per package.** It repeated what the components already import, so we removed it.

## Rules

| Rule                                                                | Checked by                                                                                                                      |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Each module imports only what its layer allows                      | [`check:workspace`](../../tools/workspace/check-workspace.mjs), [layer tests](../../tests/architecture/layerBoundaries.test.ts) |
| A table without plugins contains no plugin code                     | [`check:tree-shaking`](../../tools/build/check-tree-shaking.mjs)                                                                |
| Importing one plugin doesn't bring in the others                    | [`check:tree-shaking`](../../tools/build/check-tree-shaking.mjs)                                                                |
| The bundle of a table without plugins grows by at most 1%           | [Size budget](../../tools/build/core-budget.json)                                                                               |
| The UI Kit doesn't import the table                                 | [Shared layer test](../../tests/architecture/sharedLayer.test.ts)                                                               |
| Internal packages contain only listed modules                       | [Ownership test](../../tests/architecture/packageOwnership.test.ts)                                                             |
| Packages load in Node and render on the server                      | [Package check](../../tests/consumers/check-workspace-packages.mjs)                                                             |
| The table works with React 18 as well as 19                         | [React 18 run](../../vitest.react18.config.ts), before a release                                                                |
| The table survives React Strict Mode and hydration of server output | [Environment tests](../../apps/storybook-grid/stories/__tests__/visual/environment.test.tsx)                                    |
| Styles arrive without a manual import                               | [Style check](../../tests/consumers/check-styles.mjs)                                                                           |
| A new option or column field is recorded in the public contract     | [Contract test](../../tests/integration/contractSnapshot.test.ts)                                                               |
| Shared code has two independent users                               | Review                                                                                                                          |

A larger budget has to be written down on purpose. That records the decision, but it doesn't justify it. The reviewer still asks what users get for the extra weight.

## Behaviour

[Package delivery](../architecture/packages.md) describes how the five packages are built. The [installation guide](../../apps/docs/src/content/docs/getting-started/installation.mdx) is for app developers.

---

_Replaces 0010, 0091, 0163, 0164, 0166, 0385, 0407–0409, 0411–0429, 0432–0435, 0452, 0461, 0474 and 0475. The clipboard format in 0436, theme scope in 0256 and 0410, dates in 0384, service columns in 0444 and 0445, option lists in 0463 and component replacement in 0465 and 0472 belong to later chapters._
