# How we measure speed

**In short:** every push counts the work the table does, because counts don't depend on the machine. Time is compared only between two versions measured in turns, side by side.

## The problem

Our speed tests used to fail when an operation took longer than a fixed number of milliseconds. In one session the same commits went from passing every time to failing most of the time. We searched the history for the guilty commit and blamed an innocent one. When we ran two versions in turns, both failed. The computer itself had slowed down.

A fixed limit was wrong in both directions. It failed on a bad day, and on a good day it could miss a real slowdown of 20–30%.

It also mixed two questions:

- Is the table fast enough?
- Did this change make it slower?

## What we decided and why

**Each question has its own tool.**

| Question                               | Tool                                              | When it runs                          | Can it fail?                    |
| -------------------------------------- | ------------------------------------------------- | ------------------------------------- | ------------------------------- |
| Did one action start doing extra work? | Work counters                                     | Every push                            | Yes                             |
| Does memory keep growing?              | Long sessions with repeated actions               | Every push                            | Yes                             |
| Is this version slower than another?   | `perf:compare`                                    | Pull requests, nightly and on request | Yes, if the slowdown is certain |
| What does this feature cost?           | The table with and without it, in the same test   | On request, with `pnpm run perf`      | Yes, above its agreed price     |
| Are we fast enough?                    | A dashboard against a target of 16.7 ms per frame | On request                            | No                              |

**Counters come first.** They count updated components, created page elements and rebuilt row lists. The limit follows from what is on the screen. Ticking one row's checkbox may update that row and the header checkbox, but not the other rows. Counters don't tell us how long a frame takes, so they can't replace measurements.

**Versions take turns.** `perf:compare` measures old then new, then new then old, for at least five rounds. If the computer slows down, both sides suffer. It reports a regression only when we can be 95% confident that the slowdown is more than 10%. An unclear result gets more rounds and may stay "undetermined".

**A feature has a price, not a time limit.** With all plugins, average frame time while scrolling may be at most twice that of a bare table vertically and four times horizontally. We first aimed for twice in both directions. Horizontal scrolling didn't reach it, even in an experiment without the buttons in body cells, so the limit describes what we can keep today. The remaining cost is a known problem, not a success.

**Memory is judged by its slope.** We warm the table up, repeat an action, then repeat it twice as many times. Growth that follows the number of repeats is a leak, however small each step is. The leak detector is tested with leaks we plant on purpose.

### What we rejected

- **More precise time limits or more retries.** The computer's drift was larger than any sensible margin, and retries in a row share the same bad moment.
- **Absolute times on shared CI machines.** Their noise is larger than the differences we look for.
- **An external benchmarking tool.** We could already measure frames. We only lacked taking turns and the statistics.

## What we changed our mind about

**A shorter longest task means smoother scrolling.** We tried to draw new rows outside the scroll event. The longest tasks became much shorter, so it looked like a win. The total work was the same, only cut into pieces, and people would have seen no more frames than before. We dropped the change and now judge scrolling by the time between frames.

**The buttons are expensive.** Every row holds hidden action buttons, and we expected to remove them. Measuring each part showed that most of the cost was the icon inside. The buttons stay in place for the keyboard and screen readers, and a hidden button gets its icon only when it can be seen.

**Isolating rows with CSS will help.** Extra isolation made no difference we could tell from noise, so we didn't keep it.

## When to measure

Assess cost during [Grill](how-we-decide.md#grill). Measure changes to rendering, subscriptions, row processing, virtualisation, bulk actions, repeated controls and new plugins on representative data. Include resource lifetimes for retained state and bundle impact for new dependencies or delivery changes. Compare equivalent workloads and environments before and after. Keep significant negative results with their conditions. If there is no relevant cost, a short reason in review suffices.

## Rules

| Rule                                                                           | Checked by                                                                                 |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Key actions stay within their work limits                                      | [Work counters](../../apps/storybook-grid/stories/__tests__/visual/work-counters.test.tsx) |
| An absolute time never fails the build                                         | [Report check](../../tools/storybook/unit/perfReport.test.ts)                              |
| Versions are compared in turns, with a stated confidence                       | [Comparison check](../../tests/integration/perfCompare.test.ts)                            |
| Sensitive changes include comparable evidence for the affected workload        | Review                                                                                     |
| A state that changes many cells or rows is measured against a table without it | Review                                                                                     |
| An optimisation is measured before and after, and removed if it brings no gain | Review                                                                                     |
| Long sessions and repeated mounting don't leak                                 | [Memory tests](../../apps/storybook-grid/stories/__tests__/memory)                         |
| The core bundle stays within its size budget, and unused plugins stay out      | [`check:tree-shaking`](../../tools/build/check-tree-shaking.mjs)                           |

Feature prices aren't checked in CI, so a rising price can go unnoticed until someone runs `pnpm run perf`. The nightly comparison uses the same short list of cases as pull requests. Running the full set nightly was planned but isn't built.

## Behaviour

The [speed test cases](../../apps/storybook-grid/stories/__tests__/performance/perf-cases.ts) list what we measure. Current problems are in the [roadmap](../roadmap.md#производительность).

---

_Replaces 0092, 0099, 0149 and the performance section of 0009._
