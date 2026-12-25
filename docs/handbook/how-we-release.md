# How we release

**In short:** a person decides when a version is ready and what its notes say. One command does the repeatable work, and it refuses to start if the checks aren't green.

## The problem

At first the full set of checks ran only by hand, on one computer. Nothing stopped a broken commit from reaching the main branch. There was no release process either: no changelog, version tags or licence.

Moving the checks to CI helped, but the local Docker run and CI slowly became different. Docker skipped the style check, while CI built the same packages twice. "It passed locally" and "it passed in CI" meant different things.

## What we decided and why

**The maintainer chooses the moment and the words.** The command drafts notes from commit messages, and a person edits them for readers of the library. Commit messages explain changes to contributors, so they rarely make good release notes as they are.

**Releasing is one command.** It stops unless all of this is true:

- we are on `master`, in step with GitHub
- the only local change is the prepared changelog
- CI passed on this exact commit

After confirmation it updates every package version, commits, tags and pushes. The tag runs the checks again and then creates a **draft** release on GitHub.

**npm is a separate, deliberate step.** The tag doesn't publish packages. A published npm version can't be quietly corrected, so it needs its own permission. The packages haven't been released on npm yet.

**One list of checks for everyone.** Docker and CI run the same Nx tasks, so a check is added in one place.

**Slow checks run less often.**

| When             | What runs                                                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------------------------- |
| Every push       | Static checks, tests in Chromium, a small set in Firefox and WebKit, builds, package checks and the docs site |
| Weekly           | All browser suites in Firefox and WebKit, React 18, package installation, newest TanStack Table 9             |
| Before a release | Both lists                                                                                                    |

The weekly run means a problem in another browser is found within days, not on release day. The cost is that it can sit on `master` until then.

**Before 1.0, a breaking change raises the middle number.** For example, 0.1.4 becomes 0.2.0. Everything else raises the last number. A version range such as `^0.1.0` then never brings in a breaking change. From 1.0 we follow normal semantic versioning. Reaching 1.0 is a decision that the API is stable, so no tool makes it for us.

**The website describes the released version.** It is published with a release, not with every commit. The API reference is generated from the code. English is the source, and an outdated Russian page says so.

**The website can't quietly fall behind.** Its code examples are real files that TypeScript checks. The lists of options, variables, labels and icons come from the code. A page that names a variable we don't have fails the check. The site is built with Astro Starlight, away from the library, so its dependencies never reach our users. Its own menus and buttons come from our UI Kit.

### What we rejected

- **A version for every commit.** [TanStack](https://github.com/TanStack) works this way. Before 1.0 it would push breaking changes to people too often.
- **Changesets.** They ask for a note with every change. Our commit messages already hold that information, and the final text is edited anyway.
- **release-please.** It keeps both the timing and the notes in its own pull request. We wanted a person to own them.
- **API tables written by hand.** They drift away from the types.
- **Publishing the website with every push.** It would describe features that nobody can install yet.
- **Storybook as the only documentation.** It shows examples well, but it has no text that leads a reader from one topic to the next.
- **All checks on every push.** The slow ones would add more than half an hour to each run.
- **Checks only at night.** A broken commit would be noticed a day late.

## Rules

| Rule                                                               | Checked by                                                    |
| ------------------------------------------------------------------ | ------------------------------------------------------------- |
| Every push to `master` runs the full everyday checks               | [CI check](../../tests/integration/ci.test.ts)                |
| A release starts only from a clean, current `master` with green CI | [Release check](../../tests/integration/release.test.ts)      |
| Commit messages follow Conventional Commits                        | Review                                                        |
| Release notes are written in English and include migration steps   | Review                                                        |
| All packages share one version                                     | [Release check](../../tests/integration/release.test.ts)      |
| A published tag is never moved. A fix gets a new version           | Review                                                        |
| Every example on the website passes the type check                 | [Website tests](../../apps/docs/tests/docsSite.test.ts), DC9  |
| A Russian page is never newer than the English one                 | [Website tests](../../apps/docs/tests/docsSite.test.ts), DC3  |
| Public code comments are in English                                | [Website tests](../../apps/docs/tests/docsSite.test.ts), DC15 |
| Publishing to npm needs its own permission                         | Review                                                        |

## Behaviour

[Releasing Quarelle](../releasing.md) has the exact steps and what to do when a release stops halfway. [CI and Docker](../../tools/ci-linux/README.md) describes the checks.

---

_Replaces 0103, 0113 and 0482._
