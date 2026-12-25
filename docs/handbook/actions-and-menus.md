# Actions and menus

**In short:** a plugin describes an action as data, and the table decides how to show it: as a button, as a menu item, or in the right-click menu. The action keeps one name everywhere.

## The problem

Plugins used to give the table ready buttons. The table couldn't look inside them, so it couldn't count them, move them into a menu when a column became narrow, or name them in a message.

Each new place made it worse. The same command had one name on the button, another in the menu and a third in the list of errors.

## What we decided and why

**An action is a description.** It has a name, an icon, a rule for when it is visible, a rule for when it is disabled, and a function to run. From this the table draws a button in the header, an item in the row menu or an item in the right-click menu. The cost is that a plugin can't draw anything it wants there.

**Cells are the exception.** Buttons beside a value never move into a menu, so a description gives nothing. There the app puts its own control into `CellAction`, which only decides when it is visible.

**Active actions stay in view.** When there isn't enough space, the actions that are off go into the menu first. A sorted column keeps its sort button, so the person sees why the rows are in this order. The order of the buttons never changes.

**The right-click menu is one menu, not one for each case.** Each item looks at the cell and the selection and decides if it fits. Without any items, the browser's own menu opens.

**A disabled item says why.** The app can return a reason, and even ask the server for it. The menu opens at once, and only the item that is being checked waits. If the check fails, the item stays available, because "we don't know" isn't "no".

**Sections open in place.** A menu near the edge of the table has no room for a second menu beside it, and on a phone it is hard to hit. So the new level slides into the same window, with a way back.

**Menus don't block the page.** A press outside closes the menu and also does its work: selects a row, or opens another menu. Scrolling the table closes the menu, because its row has moved away.

**A hint doesn't cover the next command.** The hint of a button looks for free space above and then below it. If there is none, a click goes through the hint to the button under it.

**Every action has a name in one catalogue.** The plugin that owns the action also owns its text. Menus, messages for screen readers, the list of errors and the history all take the name from there, at the moment of showing. So a change of language also changes old records.

**The table reports what the person did.** `onDebugAction` gets each action with its source: mouse, keyboard, code or the table itself. Without a listener it costs nothing.

**The app can replace a whole menu.** A design system often has its own. It gets the same list of commands, already checked, and draws it. Then the keyboard and the focus in this menu are its job too.

### What we rejected

- **A single place that knows all the texts.** The core would carry the words of plugins that the app doesn't use.
- **Locking the whole menu while an item is checked.** The person must see the other items, and the reasons.
- **An option to make menus block the page.** It was the cause of a bug in Firefox, and nobody asked for it.
- **Buttons for sorting, pinning and grouping as separate exports.** They worked only inside our header. An app that wants its own button can use any button and call the table.

## What we changed our mind about

- **Cell buttons were descriptions too.** They only made simple cases longer.
- **At the limit, all actions went into the menu.** Then a sorted column looked like any other.
- **Menus covered the page with an invisible layer.** The first press outside only closed the menu, while other popups let it through.
- **Actions couldn't be stopped.** Now `onSelect` gets a signal, and [Waiting, errors and cancelling](waiting-errors-and-cancelling.md) describes the rest.

## Rules

| Rule                                                                                      | Checked by                                                                                              |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| When space ends, actions that are off leave the row first                                 | [Action layout tests](../../tests/integration/slots.test.ts), KA1 and KA2                               |
| Every reported action has a name in the catalogue                                         | [Catalogue tests](../../tests/integration/actionCatalog.dom.test.tsx), AN8                              |
| The texts of a plugin live in the plugin                                                  | [Catalogue tests](../../tests/integration/actionCatalog.dom.test.tsx), AN13                             |
| Every built-in plugin reports its actions                                                 | [Action channel tests](../../tests/integration/debugActions.test.ts), AL8                               |
| While checks finish, menu items don't appear, disappear or change places                  | [Menu state tests](../../apps/storybook-grid/stories/__tests__/visual/menu-actions-async.test.tsx), MI5 |
| A menu has no layer over the page                                                         | [Menu tests](../../apps/storybook-grid/stories/__tests__/visual/non-modal-menus.test.tsx), MM1          |
| A hint without free space lets the press through                                          | [Hint tests](../../apps/storybook-grid/stories/__tests__/visual/tooltip-pass-through.test.tsx), RHT5    |
| The published package knows the texts of its plugins, and a typo in a key is a type error | `pnpm run check:package`                                                                                |
| Importing one plugin brings in neither the code nor the texts of others                   | `pnpm run check:tree-shaking`                                                                           |
| A new action is a description, not a ready button                                         | Review                                                                                                  |

## Behaviour

The guide to [actions and menus](../../apps/docs/src/content/docs/data/actions.mdx) shows how to add an action. The guide to [customization](../../apps/docs/src/content/docs/customization/overview.mdx) shows how to replace menus and buttons. The tests for [buttons and menus](../../apps/storybook-grid/stories/__tests__/visual/action-menu.test.tsx), [sections](../../apps/storybook-grid/stories/__tests__/visual/menu-sections.test.tsx), [the right-click menu](../../apps/storybook-grid/stories/__tests__/visual/context-menu.test.tsx) and [active actions](../../apps/storybook-grid/stories/__tests__/visual/active-actions-row.test.tsx) hold the details.

---

_Replaces 0024, 0025, 0030, 0078, 0079, 0085, 0125, 0156, 0182, 0245, 0246, 0247, 0326, 0330, 0372, 0375, 0376, 0377, 0378, 0386, 0437, 0438, 0439, 0440, 0447, 0464, 0466, 0467 and 0468._
