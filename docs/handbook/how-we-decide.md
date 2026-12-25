# How we decide and change things

**In short:** we agree on examples before writing code, and tests keep that agreement true. The handbook explains why, and we edit it in place instead of adding another record.

## The problem

We used to write a numbered decision record for every need. Each one held the reasoning, the requirements, the test plan and later corrections. After 482 records this stopped working:

- **The current answer was scattered.** Understanding export meant reading four main records and corrections in several others.
- **Text and code drifted apart.** One record still required a failure mark on the export button after a later decision had removed it. The test followed the later decision.
- **The check gave false comfort.** It matched requirement IDs to test names, so a skipped, empty or commented-out test still counted. Seventeen requirements were in that state.

## What we decided and why

**Every kind of knowledge has one home.** Two copies of a fact eventually disagree.

| Question                                          | Home                                              |
| ------------------------------------------------- | ------------------------------------------------- |
| How does it behave?                               | Tests                                             |
| Why does it work this way, and what rule follows? | A handbook chapter                                |
| How do I use it?                                  | The documentation site                            |
| What are we discussing now?                       | A temporary proposal, deleted when the work lands |

**We agree on examples first.** A table of concrete cases is quick to review and turns directly into tests:

| Given                                                 | Action                           | Result                                              |
| ----------------------------------------------------- | -------------------------------- | --------------------------------------------------- |
| Search is "Batch", sorted by name in descending order | Export the current view to Excel | One file with the matching rows, in the order shown |
| Search matches nothing                                | Export the current view to Excel | One file with only the header row                   |

A change is shown as "was" and "will be", with the people it affects.

**The amount of process follows the risk.**

| Change                           | Approval                     | Test                        | Handbook                 |
| -------------------------------- | ---------------------------- | --------------------------- | ------------------------ |
| Bug with a clear intended result | No                           | Yes                         | No                       |
| New or changed behaviour         | Table of examples            | Yes                         | If the reasoning changed |
| New or changed rule              | One-page proposal            | Shared check where possible | Yes                      |
| Breaking API change              | Examples and migration steps | Yes                         | Yes                      |
| Architecture                     | Proposal with alternatives   | Where possible              | Yes                      |

**A new rule comes with its reason and its check.** The proposal gives a good and a bad example and lists the places that break the rule today. New code follows it at once. The list of old violations may only get shorter.

**One branch, and a person owns it.** Everyday work goes to `master` in small commits, each with one purpose. Separate branches left unfinished work in many places, and somebody had to put it together. An agent commits or pushes only when the maintainer allows it. The cost is that parallel tasks share one set of files, so each change has to stay narrow.

### What we rejected

- **Keeping every record and adding summaries.** The summaries and the records would become two versions of the truth.
- **Specification frameworks.** [OpenSpec](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md) has a flow we like: a change is proposed, then merged into one current specification. Its specifications are Markdown and would repeat our tests.
- **Cucumber-style scenarios.** They help when people who don't read code write scenarios together. For us they would add a second layer to every test.
- **An MCP server for the process.** Everything an agent needs is already in the repository.

## What we changed our mind about

**Decision records should never be edited.** This is common advice, and it keeps an honest history. For us it moved the work of combining old and new decisions onto every reader. Git already keeps the history, so the text can describe today.

**One requirement, one ID, one test.** The rule made gaps visible, but it also shaped tests around numbering instead of behaviour. A behaviour may need several tests, and one test may show a whole journey.

## Rules

| Rule                                                                                 | Checked by                                                        |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| New or changed behaviour is approved as examples before coding                       | Review                                                            |
| Every bug fix leaves a test that failed before the fix                               | Review                                                            |
| A test is not weakened, skipped or removed just to make a change pass                | Review. An automatic comparison with the last good run is planned |
| If a change conflicts with a test or a rule, work stops and the maintainer sees both | Review                                                            |
| An agent commits and pushes only with the maintainer's permission                    | Review                                                            |
| A rule without an automatic check says "Review"                                      | Review                                                            |
| We state what was checked and never claim that a list of scenarios is complete       | Review                                                            |

These checks are manual today. This table changes when automatic ones are added.

## Moving the old records

Every record gets one outcome: **told** in a chapter, **merged** as a detail, or **dropped** with a reason. We work through one chapter at a time:

1. Collect the records, including corrections made elsewhere.
2. Compare each requirement with the code and the tests.
3. Show the maintainer the scenarios and every contradiction.
4. Add the missing tests and write the chapter.
5. Move the lists that checks still read, update links, then delete the record.

Git history keeps the deleted records. The [old index](../decisions/README.md) maps their numbers to chapters. Comments in the code may still mention an old number.

### Until the move is finished

- A record is still in force if its chapter isn't written. Check it against the code, because it may be out of date.
- To change behaviour described in such a record, edit the requirement there and keep its ID and test. The existing check still runs.
- Add new tests to the closest existing suite, without a new requirement ID. The planned folder `tests/specs/` isn't connected to the test runner yet, so tests placed there would not run.
- New public exports still need an entry in the [functional catalogue](../../tools/testing/functional).
- New Storybook stories still need a scenario row in a record. If the feature has no record, ask the maintainer.

---

_Replaces 0001, 0002 and the "one requirement, one ID, one test" rule in 0009._
