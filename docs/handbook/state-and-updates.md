# State and updates

**In short:** each part of the table listens only to the state it shows. A change redraws the cells whose answer changed, not the whole table.

## The problem

A table with everything turned on has hundreds of cells on the screen, and each may depend on selection, highlighting, errors and permissions. If one click makes all of them check or redraw, the table feels slow, no matter how fast each cell is.

The app adds to this. It often keeps the selection in its own state, to show "3 selected" above the table. Every click then redraws the app, and it hands the table new functions and objects that mean the same as before.

## What we decided and why

**State is split into slices.** Sorting, selection, open rows and the others are stored separately, using TanStack Store. A component subscribes to one slice, or to one value calculated from it. Ticking a checkbox doesn't wake a component that shows the sort order.

**The table object isn't a signal.** `useCreateTable` returns the same object until something that affects drawing changes, such as columns, data or the plugin list. A click on a row doesn't redraw the component that created the table. To show state, subscribe where you show it:

```tsx
const rowSelection = useSlice(table, 'rowSelection')
```

This surprises people who expect the app to redraw after every change. In return, the table doesn't slow the page around it.

**State can live in the app or in the table.** Pass a value and a change handler, and the app is in charge. Pass neither, and the table keeps the state. Both ways use the same code inside, and a new value from the app is visible in the same frame.

**We compare answers, not functions.** An app may pass a new `canEditCell` function on every render. Other tables ask you to memoise it. We ask the function again and redraw only the cells whose answer changed. The app pays for the extra calls, but not for a full redraw.

**A cell has one subscription.** Plugins don't each subscribe in every cell. They declare which slices they read, and the cell listens to those. If a plugin forgets one, its cell would show old information. In development the table notices this and names the plugin and the slice.

**Restrictions are calculated, not saved.** If a setting hides part of the state, components see the reduced version while the full one stays stored. The app's change handler isn't called, because the user changed nothing.

**Nothing is saved while React is drawing.** React may start drawing and throw the result away. If we stored something at that moment, it would describe a screen that never appeared. We store after React has finished.

### What we rejected

- **Asking the app to memoise everything.** One forgotten function would make the whole table slow, and nothing would show why.
- **Finding out automatically what a plugin reads.** Plugins often read state through TanStack's methods, where we can't see it cheaply. Watching everything would cost more than it saves.
- **Letting a plugin skip the declaration.** It would work, only slowly, and its author would never learn why.
- **Comparing the contents of every object the app passes.** A deep comparison on every render costs more than it brings.

## What we changed our mind about

**One bell for everybody.** Our first system woke every subscriber after any change, and each one checked whether it cared. That was fine for a hundred cells and expensive for thousands. Now a component hears only about its own slice.

**Redrawing when a function changes.** We once redrew all visible cells for each new permission function. One key press updated 4,210 components instead of 2,333, although every answer was the same.

**One shared subscription for editing.** We merged the editing subscriptions of a cell into one, and new cells appeared faster. Then we measured other actions. Some of the longest pauses grew by about 40%, because the whole cell now redrew instead of a small part of it. We went back to small subscriptions. Fewer subscriptions isn't a goal in itself.

## Rules

| Rule                                                             | Checked by                                                                                 |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| A component redraws only for its own slice                       | [Subscription tests](../../tests/integration/reactivity.dom.test.tsx)                      |
| A redraw of the app with the same inputs doesn't reach the table | [App render tests](../../tests/integration/appRender.dom.test.tsx)                         |
| Plugins declare the slices their cells and rows read             | [Slice tests](../../tests/integration/nodeSlices.dom.test.tsx) and types                   |
| A restriction doesn't change saved state or call the app         | [Effective state tests](../../tests/integration/effectiveState.dom.test.tsx)               |
| The code that creates the table stores nothing while drawing     | [Core lint test](../../tests/architecture/coreLint.test.ts)                                |
| Key actions stay within their work limits                        | [Work counters](../../apps/storybook-grid/stories/__tests__/visual/work-counters.test.tsx) |
| Don't create an object per row when only visible rows need it    | Review                                                                                     |
| Subscribe in the smallest component that shows the value         | Review                                                                                     |

## Behaviour

The [state guide](../../apps/docs/src/content/docs/core/state.mdx) shows how to read and control state. [Reactivity](../architecture/reactivity.md) describes the mechanism.

---

_Replaces 0065, 0171, 0193, 0195, 0196, 0238 and 0239._
