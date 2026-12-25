# Plugins

**In short:** every optional feature is a plugin, ours included. The app lists the plugins it wants, and a plugin that can't work says why.

## The problem

Our table once had about twenty switches such as `enableSorting`. Adding a feature meant editing four or five files in the core, and nobody could leave a feature out of their bundle. An outside developer could add some behaviour, but not a column, a button and typed callbacks the way our own features did.

Plugins solve this and bring new problems. Two features may want the same thing. One may silently do nothing. One may crash.

## What we decided and why

**Being in the list means being on.**

```ts
useCreateTable({
  columns,
  data,
  plugins: [rowSelection(), columnSorting({ removal: false })],
})
```

A feature's settings, callbacks and state all go into its own function. The core has no second place to pass them, so there is only one answer to "who controls sorting?". The price is that you must import each feature you want.

**Our plugins and yours use the same entry.** `definePlugin` describes what a feature adds: state, buttons, a column, keys, or attributes on cells. The types of the plugin's components follow from that description, so a mismatch is a compile error.

**Behaviour and interface come apart.** `columnSorting()` sorts and adds header buttons. `columnSortingModel()` only sorts. An app with its own filter form or pager uses the model and draws the rest itself. The full plugin includes its model, so most apps never need to know about the split.

**Settings are live.** Change a plugin's option and the table follows, without being created again. You don't need to memoise the list or its functions. Two things are fixed when the table is created:

- where data is processed, in the browser or on the server;
- which plugins are in the list. To turn one on later, include it from the start with `enabled: false`.

**A narrower setting hides, it doesn't delete.** Suppose three levels of a tree are open and the app now allows one. The deeper rows close, but the table remembers them. Raise the limit and they open again.

**A plugin that can't work says so.** Sorting decides the order of rows, so dragging them is off while a sort is active. In development the console explains this once. `table.getPluginDiagnostics()` returns the state of each plugin with a reason. The table never throws an error over a combination, because combinations change while people work.

**A crash stays inside the plugin.** If a plugin's button fails to draw, that button disappears and the rest of the table works. `table.getPluginDiagnostics()` marks the plugin as failed, and the error is logged once. That includes production, where ordinary warnings stay silent. `logLevel: 'silent'` turns it off. Two things aren't covered: a crash inside a plugin's row processing can still stop the table, and a failed component doesn't try again until the table is created anew.

**Outside plugins have their own names.** They may write `data-<id>-*` and `aria-*` attributes and `--<id>-*` variables. Anything else is ignored with a warning, so two plugins can't overwrite each other by accident.

**A name tells what an option is.** `enableToolbar` switches a feature of the core, and `enabled` switches a plugin. A state is a noun: `loading` is `'initial'`, `'refresh'` or `false`. A permission is a question with a function for an answer, such as `canEditCell`. Names that come from TanStack stay as they are, even when they don't fit.

### What we rejected

- **All models in the core.** Every table would carry code for features it doesn't use.
- **A `ui: false` option.** A plugin that is present but draws nothing is hard to understand. Two names are clearer.
- **Requiring the model next to the plugin.** Every app would write two lines instead of one, for nothing.
- **Clever merging when two plugins set the same option.** The last one wins, as in TanStack, and we warn. Hidden rules would be harder to explain than a warning.

## What we changed our mind about

**Callbacks apart from the plugin.** They used to live in a separate `hooks` object, because settings were frozen and callbacks had to stay fresh. That was our difficulty, not the app developer's. Now both go in one place, and the library keeps callbacks fresh.

**Frozen settings.** Options used to be read once, and later changes were ignored without a word. But permissions arrive late and people switch modes, so options became live.

**Features hidden in the core.** Five plugins were only switches for code that sat in the table itself, about 22 KB of it. Most of that code moved out. Keyboard navigation went the other way. It belongs to the table, so it became a core option.

**A state that looked like a feature.** `enableSkeleton` and `enableLoading` sounded like settings, but they meant "data is loading now", and both could be on at once. One `loading` option replaced them.

## Rules

| Rule                                                                                   | Checked by                                                                                            |
| -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Every built-in plugin reports when it can't work                                       | [Plugin contract test](../../tests/integration/pluginContract.test.ts)                                |
| Every built-in plugin passes the accessibility scan                                    | [Plugin accessibility test](../../apps/storybook-grid/stories/__tests__/visual/plugin-a11y.test.tsx)  |
| A failing plugin doesn't take the table down                                           | [Plugin error tests](../../tests/integration/pluginErrors.dom.test.tsx)                               |
| A plugin crash is logged in production                                                 | [Plugin error log test](../../tests/integration/pluginErrors.test.ts)                                 |
| Options are live unless declared fixed                                                 | [Live option tests](../../tests/integration/reactiveArgs.dom.test.tsx)                                |
| A narrower option keeps the saved state                                                | [Effective state tests](../../tests/integration/effectiveState.dom.test.tsx)                          |
| Built-in plugins together cause no overwrite warnings                                  | [Plugin warning tests](../../tests/integration/pluginWarnings.dom.test.tsx)                           |
| A plugin's options are declared in the types                                           | [Plugin option test](../../tests/integration/pluginOptions.test.ts)                                   |
| `enabled` turns a plugin on or off, and permission checks are named like `canEditCell` | [Naming tests](../../tests/integration/naming.test.ts), FN1 and FN2                                   |
| Loading is one option with three values, and the old names don't return                | [Naming tests](../../tests/integration/naming.test.ts), FN3 and FN6                                   |
| Two plugins that touch the same rows or cells are tested together                      | [Combination tests](../../apps/storybook-grid/stories/__tests__/visual/cross-plugin.test.tsx), Review |

When two features conflict, decide which one wins, write it in the chapter about that feature, and make the other report the reason.

## Behaviour

[Writing a plugin](../../apps/docs/src/content/docs/plugin-authoring/overview.mdx) is the guide for authors. [Plugins and slots](../architecture/plugins-and-slots.md) describes the mechanism.

---

_Replaces 0022, 0023, 0027, 0028, 0036, 0037, 0039, 0106, 0120, 0140, 0167, 0168, 0170, 0173, 0382, 0448 and 0449. Replacing components (0243) has its own chapter in part 7._
