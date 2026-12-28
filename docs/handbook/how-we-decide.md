# How we develop Quarelle

**In short:** agree on what people will see, work in small steps and show what proved the result. Start with [the route](#choose-a-mode), then check [readiness](#agreement) and [completion](#verification). The same decisions apply to people and agents.

## The problem

We used to write a numbered decision record for every need. Each one held the reasoning, the requirements, the test plan and later corrections. After 482 records this stopped working:

- **The current answer was scattered.** Understanding export meant reading four main records and corrections in several others.
- **Text and code drifted apart.** One record still required a failure mark on the export button after a later decision had removed it. The test followed the later decision.
- **The check gave false comfort.** It matched requirement IDs to test names, so a skipped, empty or commented-out test still counted. Seventeen requirements were in that state.

## What we decided and why

```mermaid
flowchart TD
  U[Understand the task and existing contract] --> M{Choose a mode per part}
  M -->|Direct or proven Fix| R{Ready and authorised?}
  M -->|Change or Design| G[Grill and review requirements]
  G --> A[Agree on examples and scope]
  A --> R
  R -->|No| W[Wait on this part]
  R -->|Yes| I[Implement one complete slice]
  I --> V[Verify and review]
  V -->|Defect or next slice| I
  V -->|Material change| G
  V -->|Done| D[Consolidate knowledge and report]
```

### Choose a mode

| Mode   | Evidence and example                                                         | Before editing                                                        |
| ------ | ---------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Direct | Wording, formatting or internal refactoring with unchanged contracts         | Confirm scope and how to check preservation                           |
| Fix    | A test, binding rule or public documentation establishes the expected result | Reproduce the defect with a failing check before fixing it            |
| Change | A new effect, a different default or a bug with several plausible answers    | Focused Grill and approved examples                                   |
| Design | A decision that other work will depend on                                    | Grill, alternatives, consequences and agreement in proportion to risk |

Use Design for any of these, even in a small diff:

- a new public component or standalone plugin
- an extension mechanism
- architecture or module boundaries
- a breaking change
- a shared standard
- ownership of data, state or lifecycle
- material performance, distribution or dependency decisions
- a joint redesign of several capabilities

A similar feature suggests a solution. It cannot prove a bug. Mix modes where appropriate. For example, keep the failing Fix test for lost edits and use Design for a proposed transfer of draft ownership. Reopen only affected decisions. A request for an explanation or a read-only audit ends with an answer.

### Grill

Grill is a conversation about unresolved choices. Its length depends on uncertainty. The [interview guide](../../.agents/skills/quarelle-grill/SKILL.md) gives the detailed prompts.

```mermaid
flowchart TD
  N[Identify the consumer and need] --> E[Inspect contracts, examples and alternatives]
  E --> Q{Unresolved decision?}
  Q -->|Yes| C[Compare options and recommend one]
  C --> H[Ask the maintainer and update dependent choices]
  H --> Q
  Q -->|No| T[Check gaps, feasibility and preserved behaviour]
  T --> P[Independent requirements review when required]
  P -->|Open issue| Q
  P -->|Clear| F[Present one proposal]
```

Start with the smallest useful outcome, including what existing features can do. Use a quick source check for familiar choices, compare equivalent cases for new ones and investigate high risks in depth. Reuse current evidence. Check lifecycle, failure and recovery, combinations, accessibility, scale and testability early. Give a new extension mechanism and each incompatible change their own Grill.

Respect hard constraints and budgets. For remaining trade-offs prefer, in order, correctness and predictable data, demonstrated need, accessibility and usability, consistency within Quarelle, a simple API, performance at scale, extensibility, maintenance cost and market convention. Departures from convention need evidence.

### Agreement

Present one proposal in chat or a [temporary specification](#temporary-work). State the goal, consumer, scope and exclusions. Describe added, modified, removed and preserved behaviour. Show before, after and who is affected. Include **every new observable effect**, even defaults derived from a standard. For example, a proposed export contract might include both rows below.

| Given                                  | Action                  | Result                                |
| -------------------------------------- | ----------------------- | ------------------------------------- |
| Search matches two rows sorted by name | Export the current view | Both matching rows in displayed order |
| Search matches nothing                 | Export the current view | A file with only the header row       |

Show consumer code for public API changes, defaults and controlled use where relevant. Include reasons, alternatives, architecture, risks, compatibility, migration, performance expectations and how to check the result.

| Decision                                                                                              | Who decides                                                                       |
| ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Apply a binding standard, choose private implementation details or strengthen a check within scope    | Contributor                                                                       |
| Resolve ambiguity, change behaviour, public API, ownership, dependencies, budget, scope or exceptions | Maintainer                                                                        |
| Approve a proposed solution                                                                           | Maintainer                                                                        |
| Start implementation                                                                                  | Explicit task instruction covering that scope. Approval alone leaves work on hold |

**Definition of Ready.** The need, scope, expected results and checks are clear. Required research, decisions, reviews and permissions are in place. No unresolved conflict affects this part. A direct request to fix a proven bug suffices. The maintainer can approve and commission a change in one message.

Stop the affected part when a new finding would change a decision, weaken a promise or exceed a budget. Explain the original decision, finding, consequences and options. Ask again only for the delta unless accumulated changes alter the overall intent. Continue independent authorised work.

### API and architecture

Start with a useful default. Consider existing configuration, composition, a specific option and finally an extension point, in that order. Keep common use simple and advanced controls discoverable. Prefer one owner, explicit types, local changes and reversible composition. Share repeated knowledge where it has one reason to change. Avoid speculative hooks.

Compare the current stack, browser primitives, supported upstream extensions, third-party packages and a local implementation. Include fit, maturity, maintenance, licence, security, bundle cost, speed, isolation, accessibility and compatibility with React, SSR, TypeScript and browsers. Private interfaces and patches require Design with an exit plan.

Breaking changes include callback order, timing, state, defaults, CSS, icons, semantics, keyboard behaviour and supported environments. Before publication assess actual users and avoid unnecessary aliases. For public 0.x use a minor release with migration guidance and changelog. From 1.0 use a major release and deprecate first where feasible. Record incompatibility in architecture and the report.

### Implementation

Deliver small end-to-end slices, highest uncertainty first. For each group of related behaviours observe the intended failure, implement the smallest working change, then refactor and rerun. See [test evidence](how-we-test.md#evidence) and [performance](how-we-measure-speed.md). Keep each slice within the agreed contract.

Resolve failures introduced by the work. Fix clear related blockers with regression coverage and technical blockers with no contract change within authority. Report them separately. Isolate unrelated findings. A blocker requiring new behaviour or broader authority goes back to the maintainer.

### Independent review

Require independent requirements review before the final proposal for substantial Design. Require independent implementation review for changes affecting the engine, virtualisation, reactivity, ownership, architecture, public contracts, CI or testing policy, development workflow, bulk migrations or risk of data loss.

A reviewer uninvolved in the work gets the task, relevant sources, constraints and evidence in a fresh context. Ask for missing cases, contradictions, regressions and weak evidence. Resolve findings on their merits and have corrections rechecked. A read-only agent may research, diagnose, audit or review independently. No further delegation or write access follows from that permission.

If unavailable, try another independent session, review tool or uninvolved person, including the maintainer if independent. Record attempts and gaps. Self-review cannot satisfy this condition. Before implementation wait for review or an explicit maintainer waiver for this case. After implementation report verification pending until required review is complete. Never claim an exception as a pass.

### Verification

Select the [scope of checks](../testing/coverage.md#verification-scope) by risk. Reuse results only when relevant inputs, environment and scope still match.

**Definition of Done.** All agreed results and preserved guarantees have appropriate evidence. Applicable checks and independent reviews are complete, findings addressed and corrections checked. Sources, links, examples, compatibility and known limitations are current. Report residual risks, exceptions and any unperformed checks. A pending Git operation alone does not prevent technical completion. Partial delivery, a missing required run or a failed check does.

| Status                            | Meaning                                            |
| --------------------------------- | -------------------------------------------------- |
| Completed                         | All applicable conditions met                      |
| Implemented, verification pending | Work present, required evidence missing            |
| Partially implemented             | Some agreed outcomes still missing                 |
| Blocked                           | An external prerequisite prevents further progress |
| Verification failed               | A required check found an unresolved failure       |
| Awaiting decision                 | A choice or permission is outstanding              |

Continue while authorised work remains. For a small edit give the result and check. For normal changes include files, rationale, decisions, risks, migration and passed, failed and unrun checks. For complex changes add a table linking each outcome to the scenario, observed failure, final evidence and remaining gap. Keep the report with the task.

### Knowledge and conflicts

Use the [source matrix](../README.md). An approved proposal governs its explicit delta. Tests describe concrete cases, types and JSDoc the API, the handbook reasons and rules, architecture the mechanism. Code and runs show what happens in a version. The [functional catalogue](../testing/coverage.md#каталог-возможностей-и-сценариев) records consumer promises and associated checks. Follow [current registration rules](#until-the-move-is-finished).

Keep a promise when changing it would require agreement or notice to users. For example, preserving visible data on request failure is a promise. A timeout on page three is a test case. Technical tests need no artificial promise. Preserve keys through clarification, test renaming and bug fixes. Give a material change a new key. Remove promises only by agreement, showing the difference. Never reuse a key for a different meaning. Git keeps history.

Correct demonstrable clerical drift locally. For semantic conflicts check history, evidence and impact. Present both sides and recommend a resolution. Do not silently elevate current behaviour or an old document over a conflicting contract. Apply an explicitly agreed replacement without asking again.

### Temporary work

Use chat for everyday work. Keep one `docs/proposals/<topic>.md` for a large feature, architecture, new extension mechanism, breaking change, migration, interdependent stages, shared agreement across contributors, likely context loss or an explicit request. Respect read-only requests. Use Draft, Approved, In progress, Paused, Verified, Superseded or Rejected. Preserve the approved text and separate amendments until the first authorised commit. Prefer a separate specification commit. Consolidate lasting knowledge into its existing homes. Remove the temporary file only once decisions are preserved in Git and consolidation is complete. Keep no parallel archive.

Use a short handoff outside the repository when work crosses sessions and progress would otherwise be lost. Recheck its claims and current authority on resumption. A handoff grants no permissions.

Work on `master`, preserve others' changes and keep commits atomic. Agents need explicit permission for each commit by default. A specified series may be authorised for one task. Push, release, publication, installation and dependency updates each need their own authority.

### What we rejected

- **Keeping every record and adding summaries.** The summaries and the records would become two versions of the truth.
- **Specification frameworks.** [OpenSpec](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md) has a flow we like: a change is proposed, then merged into one current specification. Its specifications are Markdown and would repeat our tests.
- **Cucumber-style scenarios.** They help when people who don't read code write scenarios together. For us they would add a second layer to every test.
- **An MCP server for the process.** Everything an agent needs is already in the repository.

## What we changed our mind about

**Decision records should never be edited.** This is common advice, and it keeps an honest history. For us it moved the work of combining old and new decisions onto every reader. Git already keeps the history, so the text can describe today.

**One requirement, one ID, one test.** The rule made gaps visible, but it also shaped tests around numbering instead of behaviour. A behaviour may need several tests, and one test may show a whole journey.

## Rules

| Control                                                            | How to check                                                                    |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Scope, mode, Grill, approvals, authority and exceptions            | Review the request and decision record against the examples                     |
| API, architecture, compatibility and knowledge ownership           | Review the diff, examples and affected sources                                  |
| Evidence, review independence, readiness, completion and reporting | Review test output, findings and unresolved items                               |
| Instructions and routing                                           | [Agent scenarios](../testing/agent-behaviour.md) after material changes         |
| Objective invariant                                                | Type, lint, test or CI error where available. Flag ambiguous changes for review |

For any new rule, show the problem, why existing controls fall short, scope, good and bad examples, enforcement, cost, existing violations, adoption and when to reconsider it. The maintainer approves normative changes. Technical maintenance may preserve meaning without approval. Name the check or say **Review**. For example, require evidence of a failed assertion for a fix. Counting a broken import would reward the wrong failure. A baseline of legacy violations may only shrink. Prefer improving an existing rule over adding ceremony.

## Moving the old records

Every record gets one outcome: **told** in a chapter, **merged** as a detail, or **dropped** with a reason. We work through one chapter at a time:

1. Collect the records, including corrections made elsewhere.
2. Compare each requirement with the code and the tests.
3. Show the maintainer the scenarios and every contradiction.
4. Add the missing tests and write the chapter.
5. Move the lists that checks still read, update links, then delete the record with permission.

Git history keeps the deleted records. The [old index](../decisions/README.md) maps their numbers to chapters. Comments in the code may still mention an old number.

### Until the move is finished

- Records 0088 and 0089 remain in force until contrast checks return and migration is approved. Other live records apply until their chapter exists. Check each record against the code, because it may be out of date.
- To change behaviour described in such a record, edit the requirement there and keep its ID and test. The existing check still runs.
- Add new tests to the closest existing suite, without a new requirement ID. The planned folder `tests/specs/` isn't connected to the test runner yet, so tests placed there would not run.
- New public exports still need an entry in the [functional catalogue](../../tools/testing/functional).
- For each customer scenario, link one story through `parameters.scenario` to the active record or the [migrated registry](../../tools/testing/migrated-records.json). Follow the [story guide](../guides/storybook.md) for Playgrounds and other exceptions. Ask the maintainer if the topic has no applicable record number.

We [plan to check](../roadmap.md#traceability) which guarantees have lost coverage and whether every required test ran. Keep current checks until a pilot and migration prove equivalent protection.

---

_Replaces 0001, 0002 and the "one requirement, one ID, one test" rule in 0009._
