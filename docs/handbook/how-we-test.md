# How we test

**In short:** a test must fail when the behaviour it describes breaks. We use real browsers for what people do, stories as the shared set of examples, and automatic checks that make a forgotten decision visible.

## The problem

At one point every test was green, yet people could not open a cell editor with the mouse. The test clicked instantly. A person holds the button for a moment, and in that moment the table moved focus and closed the editor.

Looking closer, we found more tests that proved less than they promised:

- some still passed with the feature's protection removed
- some checked the button when the requirement said "the button or Enter"
- features worked alone and failed together, such as editing with keyboard navigation
- accessibility was checked only before anyone touched the table, so waiting and failed states were missed

Line coverage would not have helped. Those tests ran the right lines.

## What we decided and why

**A test has to fail first.** For a bug, it fails on the old code. For behaviour that already works, we break the code briefly and check that the test notices. A test that never fails is not counted as protection. This makes each test slower to write, and we accept that cost.

**We check what a person or an app can observe.** Tests read the page, accessibility attributes, public API and callbacks. Internal state is checked only by the tests of the module that owns it. Elements are found by role or a stable attribute, so a restyled component doesn't break unrelated tests.

**Each level answers its own question.** We choose the narrowest one that can show the defect:

| Level                | Question                                                      |
| -------------------- | ------------------------------------------------------------- |
| Unit and integration | Is the logic right, and do the modules work together?         |
| Real browser         | Do layout, focus, gestures and components behave?             |
| Storybook            | Do the examples work, and are they accessible in both themes? |
| Consumer app         | Do the built packages work after someone installs them?       |
| Performance          | Is it still fast? This has its own chapter                    |

**Sensitive features are tested in every mode that can break them.**

| If the feature depends on | Test it with                                              |
| ------------------------- | --------------------------------------------------------- |
| Focus                     | Keyboard navigation on and off                            |
| Mounted rows or cells     | A row that scrolls away and comes back                    |
| Row order                 | Sorting and a page change                                 |
| The table's role          | Each of `table`, `grid` and `treegrid` where it can occur |

**A guided story carries its own check.** Many stories are small apps with a pretend server, so they can break while the library is fine. Each guided story therefore plays its own scenario and checks the result. An operation that waits for a server shows success and failure. If one of them can't happen, we write down why.

**Checks ask the question we might forget.** A new plugin option fails a check until someone states whether it works the same with client-side and server-side rows. A new asynchronous callback fails until its success and failure have a story or a reason. These checks force a decision. They don't prove that the decision is correct.

**Behaviour is the same in every supported browser.** We don't use a feature that some supported browsers lack. The minimum versions are Chrome and Edge 111, Firefox 128, Safari 17.1, Opera 98 and Samsung Internet 22. Test tools only offer recent browser engines, so the built CSS is compared with browser support data instead.

### What we rejected

- **A coverage percentage as a goal.** We publish the numbers to find untested code, but running a line doesn't prove its result.
- **Automatic mutation testing.** Repeating the browser tests for every small code change would take hours. Breaking one place by hand gives a similar signal for new tests.
- **"The last two versions" of each browser.** That line moves by itself, while many companies stay on older versions.
- **Running every scenario on both row models and comparing the pages.** Intended differences would hide the real ones.

## What we changed our mind about

**One browser is enough.** Almost all tests ran only in Chromium. Our first full run in Firefox and WebKit found real defects: after a mouse click, arrow keys moved focus in Firefox with no visible focus ring, and deep tree lines disappeared. Now every browser suite also runs in both engines before a release, except for listed exclusions with a reason. The run is too long for every change, so a defect in one engine can stay unnoticed until then.

**Separate tests for stories.** They repeated the steps the story already described. The story now carries its own check.

## Evidence

A red test reaches the intended assertion and fails for the predicted reason. A broken import, an unrelated timeout or a setup failure tells us nothing about the behaviour. Build the minimum scaffold if necessary. When strengthening a passing test, show the defect the old check missed. Isolate temporary mutations, restore them and verify the restored state.

Cover each distinct risk at the narrowest effective level. Add a second level only for another risk, such as actual focus movement in a browser. Cover relevant pairs and specific higher-order interactions where failures are costly or known. State unsupported combinations. A story demonstrates usage. Only an executed assertion, for instance in a play function, provides automated evidence.

Separate the method (automated, manual or mixed) from the result. Record the environment, version, date, steps and observation for manual checks. Emulation cannot attest to real assistive technology use. Missing, skipped and retried checks stay visible. A retry cannot erase the first failure.

## Rules

| Rule                                                                                                               | Checked by                                                                                  |
| ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| Removal of a unique check, weaker assertions, exclusions, skips and lower thresholds require a maintainer decision | Review                                                                                      |
| A new test has been seen to fail for the reason it describes                                                       | Review                                                                                      |
| Every part of a promise is checked, including "or" and "without"                                                   | Review                                                                                      |
| A user's path has at least one test with real browser input                                                        | Review                                                                                      |
| Features are tested in the modes listed above                                                                      | Review                                                                                      |
| A new visual state passes accessibility checks in both themes                                                      | Test of the feature. Contrast checks are [paused](../roadmap.md#возврат-проверок-контраста) |
| Tests don't search by generated class names                                                                        | [Selector check](../../tests/integration/testSelectors.test.ts)                             |
| An asynchronous callback shows success and failure, or a reason                                                    | [Outcome check](../../tools/storybook/unit/scenarioCompleteness.test.ts)                    |
| A plugin option states how it works with both row models                                                           | [Row model check](../../tests/integration/modelParity.test.ts)                              |
| Guided stories play and check their steps                                                                          | [Guide check](../../tools/storybook/unit/guidePlay.test.ts)                                 |
| Built CSS works in the minimum browser versions                                                                    | [`check:browsers`](../../tools/build/check-browsers.mjs)                                    |
| All browser suites run in Firefox and WebKit, except listed exclusions                                             | [Engine check](../../tools/storybook/unit/engines.test.ts)                                  |
| A guarantee in the architecture documents has a test or is listed as a known problem                               | Review                                                                                      |

## Behaviour

[Test levels and release criteria](../testing/README.md) and [coverage reports](../testing/coverage.md) describe the daily work. [Writing stories](../guides/storybook.md) covers guides and their steps. Emulation can't replace a person with a [screen reader](../testing/screen-readers.md), so that check stays manual.

---

_Replaces 0009 except its performance section, 0042, 0043, 0084, 0093, 0117, 0124, 0130, 0151, 0187, 0225 and 0233._
