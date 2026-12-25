# Why TanStack, and where we left it

**In short:** TanStack Table gives us columns, state and a way to add features. We build on its public API. Where it couldn't be fast enough for us, we wrote our own part behind the same API.

## The problem

A table needs a model: which columns exist, what is sorted, which rows are selected. Writing one from scratch takes years, and most of it has nothing to do with what makes a table pleasant to use.

Building on someone else's model has a risk too. If you depend on how it works inside, a small update can break you. The worst case isn't a failed build. It's a table that quietly shows the wrong rows.

## What we decided and why

**We compose, we don't fork.** TanStack Table owns column definitions, header groups, visibility, order, widths and state. Our features are added through its extension points. Anyone who knows TanStack will recognise our column definitions.

**The app brings TanStack Table itself.** It's a peer dependency, like React. The app and Quarelle share one copy, so our additions to its types are visible in the app's own code. We accept any 9.x version, which is only safe because of the next decision.

**We build the list of rows ourselves.** TanStack rebuilds its row lists from scratch after most changes. Our row engine updates the part that changed, and serves local and server data in the same way. It uses only documented TanStack functions. A plugin or an app that asks TanStack's usual methods for rows still gets an answer. [Our row engine](our-row-engine.md) explains how it works.

**We carry a patched copy of TanStack Virtual.** This library calculates which rows are on screen. When rows were added at the end of a long list, it measured every row again. With 100,000 rows that cost 48–83 ms on a slowed-down processor, and nothing outside the library could tell it that the beginning hadn't changed. Our patch starts from the first row that differs.

The copy is the only fork we have, and it has strict terms:

- The original version and its file checksums are recorded.
- Every change of ours is in one patch file.
- A test removes the patch and compares the result with the original.
- The original license travels with our packages.
- The change is prepared as a proposal for TanStack. If they accept it, our patch gets smaller.

**Types that belong to TanStack stay out of our promises.** Our public types describe the table's own columns and rows, not the virtualizer's objects. We can change the virtualizer without breaking an app.

The cost is that updates are our job. Each new version of TanStack Virtual means applying the patch again and repeating the scrolling tests. An app that also uses TanStack Virtual gets two copies.

### What we rejected

- **Leaving TanStack Table completely.** We would have to rewrite columns, headers, widths and state. Our measurements didn't show that this would make the table faster.
- **Accepting only a narrow range of versions.** Every small TanStack release would block somebody's installation.
- **Shipping our own fixed copy of TanStack Table.** An app that uses it directly would have two, and our type additions wouldn't reach its imports.
- **Patching the installed library.** The fix would reach our own tests and nobody else.
- **Waiting for TanStack to fix it.** There was no issue or proposal to wait for.

## What we changed our mind about

**Working around version 8.** In TanStack Table 8, any change recalculated the whole table. We wrote our own subscription system so that at least React would redraw less. It helped, but the recalculation stayed. With all plugins on a table of 1,000 by 1,000 cells, the first render blocked the page for almost three seconds on a slowed-down processor. We moved to version 9, which stores each part of the state separately, and deleted our system.

**Replacing row lists one at a time.** On version 9 we first swapped single steps, such as filtering or sorting, for faster ones. They relied on details that TanStack never promised: which objects survive an update and which are changed in place. Between two minor versions more than 30 of its modules changed. We replaced this with one engine that depends only on the public API.

## Rules

| Rule                                                                            | Checked by                                                          |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| The row engine uses only TanStack's public API                                  | [Row engine tests](../../tests/integration/rowEngine.test.ts)       |
| Plugins behave the same with local and server rows, or the difference is listed | [Parity test](../../tests/integration/modelParity.test.ts)          |
| The virtualizer is imported only from our copy                                  | [Vendor test](../../tests/architecture/vendorVirtual.test.ts)       |
| Our copy equals the original plus the patch                                     | [Vendor test](../../tests/architecture/vendorVirtual.test.ts)       |
| Our column fields never reuse a TanStack field name                             | [Contract test](../../tests/integration/contractSnapshot.test.ts)   |
| Public types don't expose the virtualizer                                       | [Package check](../../tests/consumers/check-workspace-packages.mjs) |
| A new fork or patch needs the author's approval                                 | Review                                                              |

## Behaviour

[Boundaries with other libraries](../architecture/upstream-foundations.md) lists every TanStack function the row engine relies on. The [update guide](../../libs/runtime/virtualization/src/tanstack-virtual/README.md) explains how to move our copy to a new version.

---

_Replaces 0004, 0007, 0026, 0143, 0431 and 0462. The basic table requirements in 0004 move to the chapters of part 3._
