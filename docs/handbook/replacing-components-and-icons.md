# Replacing components and icons

**In short:** an app gives the table its own checkbox, button or icon once, and the table uses it everywhere. The app's component draws the control. The table still decides what it does and when it is shown.

## The problem

A product usually has a design system before it has our table. Its checkbox should appear in rows, in the header and in the list of columns. These three look the same but do different things: one selects a row, another selects all rows, the third hides a column.

We first tried this with the tools that we had. Changing the icon left our own control around it. Replacing a whole search field or pager worked, but the app had to call the table's methods itself. It then lost the typing delay, the server requests and the announcements that our control gave.

## What we decided and why

**Choose the smallest level that solves the task.** There are five, and one table can mix them.

| Level                  | Example                             |
| ---------------------- | ----------------------------------- |
| Theme and styles       | Our button in the product's colours |
| Content of one place   | An avatar in a cell                 |
| A shared component     | One product checkbox everywhere     |
| The view of one plugin | A special "select all" checkbox     |
| A whole widget         | The product's own pager or panel    |

**Shared components are roles.** The `components` prop takes a component for a role, such as `Checkbox`, `Button` or `Field`. A role that isn't given keeps our control. The map works for one table, including its menus and tooltips, so two tables on a page can look different.

**The table keeps the behaviour.** A plugin knows the state and the command, and passes both to the component. The component draws the control and forwards the `ref`, handlers and accessibility attributes to the element that takes focus. It is a contract, and a component that ignores a part of it breaks the keyboard or the screen reader.

**The more specific choice wins.** For "select all", the table looks first at the option of the row selection plugin, then at the shared `Checkbox`, then at our own. A replaced header checkbox doesn't affect the rows.

**A component can use ours inside.** An app may only want to wrap our button. Within a replacement for a role, that role points back to our control, so it doesn't call itself in a circle.

**Changing one role updates only its users.** A new map with the same components costs no renders. Even so, define the components outside render. Otherwise each render makes a new type, and the control loses its focus.

**A whole widget gets commands, not internals.** Search and pagination have public hooks with the state, the available commands and their status. The list of columns has a hook too, with the same tree and commands as our panel. A widget built on them takes the same path as ours, with its delays and server requests. The app takes care of its own popover, focus and Escape.

**A list inside our panel closes first.** A product's select may open its list elsewhere on the page. It opens the list in the container that we pass and reports when it opens and closes. The first Escape then closes the list, and the next one closes our panel.

**We don't load what is replaced.** With the app's calendar, time field, select or lookup field, the browser doesn't download our version of it.

**A placeholder has the size of the real control.** The app's checkbox and icon button can state their size in a `skeleton` property. While rows load, the table draws placeholders of that size, so nothing jumps when the rows arrive. Other roles don't have this property.

**Icons are a partial set.** The `icons` prop replaces any icon by its name. A plugin brings its own default icons, so an app without the plugin doesn't download them. A third-party plugin gives its icon together with a fallback, because it can't count on the icons of another plugin.

**The types come from the table's package.** An app with its own design system doesn't have to install our UI Kit to describe a replacement.

### What we rejected

- **A component option in every plugin.** The app would pass the same checkbox many times, and other authors' plugins would still miss it.
- **One list of all widgets in the table.** The core would have to know every plugin, present and future.
- **Only colours, icons and slots.** That is enough to add a control, but not to replace one.
- **Exporting our full set of icons.** Importing one icon from it kept the whole set in the app's bundle.

## What we changed our mind about

- **Roles shared one registry.** Because of it, the UI Kit depended on the table. Now each role has a context of its own.
- **Many helper types were public.** An app now takes the props of any role from `UiRoleProps`, and the helpers are private.
- **Some icon names did nothing.** We removed four names that no control used. A public name must have a place where the user can see it.

## What isn't finished

Not every built-in control can be replaced yet. Each place that still draws our component directly is recorded with a reason in a [list](../../tests/architecture/uiRoleBaseline.txt), and a test fails when a new one appears without a record. A public test kit for replacements is also still a plan. The [roadmap](../roadmap.md) has the order of work.

## Rules

| Rule                                                            | Checked by                                                                                                         |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| A control with a role is drawn through that role                | [Role rules](../../tests/architecture/uiRoleRules.test.ts), DCMP17 and DCMP18                                      |
| A missing role uses the built-in control                        | [Component tests](../../apps/storybook-grid/stories/__tests__/visual/components.test.tsx), DCMP1                   |
| `ref`, focus and accessibility attributes reach the replacement | [Component tests](../../apps/storybook-grid/stories/__tests__/visual/components.test.tsx), DCMP7                   |
| Replacing one role doesn't redraw the users of another          | [Component tests](../../apps/storybook-grid/stories/__tests__/visual/components.test.tsx), DCMP5 and DCMP6         |
| Each table uses its own components in menus                     | [Component tests](../../apps/storybook-grid/stories/__tests__/visual/components.test.tsx), DCMP12                  |
| A replacement can use the built-in control                      | [Delegation tests](../../apps/storybook-grid/stories/__tests__/visual/role-delegation.test.tsx), UIKB16 and UIKB33 |
| Placeholders match the size of a replaced checkbox or button    | [Component tests](../../apps/storybook-grid/stories/__tests__/visual/components.test.tsx), DCMP26                  |
| Escape closes the inner list before the panel                   | [Nested select tests](../../apps/storybook-grid/stories/__tests__/visual/nested-select.test.tsx), DCMP21           |
| The search and pagination hooks have the same four parts        | [Controller tests](../../tests/integration/featureController.test.ts), DCMP24                                      |
| The UI Kit doesn't depend on the table's list of roles          | [Shared layer tests](../../tests/architecture/sharedLayer.test.ts), UIKB32                                         |
| Every public icon name can be replaced                          | [Icon tests](../../apps/storybook-grid/stories/__tests__/visual/grid-icon-overrides.test.tsx), IC4                 |
| A new icon name has a visible place, with a test there          | Review                                                                                                             |
| A new control names its owner and the way to replace it         | Review                                                                                                             |

## Behaviour

Separate tests hold the roles of the [select](../../apps/storybook-grid/stories/__tests__/visual/grid-select.test.tsx), the [lookup field](../../apps/storybook-grid/stories/__tests__/visual/grid-combobox.test.tsx) and [dates and time](../../apps/storybook-grid/stories/__tests__/visual/date-roles.test.tsx). Replacing whole menus is described in [Actions and menus](actions-and-menus.md). The [customization guide](../../apps/docs/src/content/docs/customization/overview.mdx) shows an example for each level, and the [icon reference](../../apps/docs/src/content/docs/customization/icons.mdx) lists the names.

---

_Replaces 0243, 0391, 0397, 0430, 0457, 0458, 0459, 0460, 0465, 0470, 0471, 0472, 0473, 0478 and 0479._
