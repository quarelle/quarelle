# Contributing to Quarelle

Thank you for helping. This page takes you from an idea to a pull request. The reasons behind the process are in the [handbook](docs/handbook/README.md).

Some internal documents are still in Russian: the architecture notes, the UI Kit guides and the instructions for AI agents. You can ask your questions in English in an [issue](https://github.com/quarelle/quarelle/issues).

## Before you write code

Use the [development standard](docs/handbook/how-we-decide.md) for each part of the task. Direct covers edits that preserve the contract. Fix needs an established expectation. Change covers new or uncertain behaviour. Design covers [higher-risk decisions](docs/handbook/how-we-decide.md#choose-a-mode), including new public components and plugins.

For Change and Design, use the issue to resolve open choices with the maintainer (Grill). Agree on the proposal and confirm who should implement it before starting. Include all new effects and consumer API examples. Check [independent review requirements](docs/handbook/how-we-decide.md#independent-review) and when to keep a [temporary specification](docs/handbook/how-we-decide.md#temporary-work).

| You want to                      | Start with                                                                                 |
| -------------------------------- | ------------------------------------------------------------------------------------------ |
| Fix a typo or a wrong sentence   | A pull request                                                                             |
| Fix a bug with a clear result    | A pull request with a test that failed before the fix                                      |
| Add or change behaviour          | An issue with a table of examples. Wait for a maintainer to agree                          |
| Add or change a rule             | An issue with the rule, its reason, a good and a bad example, and the places that break it |
| Change the API in a breaking way | An issue with examples and migration steps                                                 |
| Change the architecture          | An issue that compares the alternatives                                                    |

If you aren't sure whether something is a bug or a change, open an issue first.

### A table of examples

We agree on examples because they are quick to review and turn directly into tests:

| Given                                                 | Action                           | Result                                              |
| ----------------------------------------------------- | -------------------------------- | --------------------------------------------------- |
| Search is "Batch", sorted by name in descending order | Export the current view to Excel | One file with the matching rows, in the order shown |
| Search matches nothing                                | Export the current view to Excel | One file with only the header row                   |

If the behaviour already exists, show what happens now, what will happen and who it affects. Think about empty data, long text, keyboard, touch, server-side data, cancelling, failures, both interface languages and other plugins.

[How we develop Quarelle](docs/handbook/how-we-decide.md) explains the whole process.

## Set up the project

You need:

- the Node.js version from [`.nvmrc`](.nvmrc)
- the pnpm version from `packageManager` in [`package.json`](package.json)
- Docker for the tests

```bash
pnpm install --frozen-lockfile
```

Then start what you need:

| Command                 | What it opens                         |
| ----------------------- | ------------------------------------- |
| `pnpm run storybook`    | Examples of the table and its plugins |
| `pnpm run storybook:ui` | Examples of the UI Kit                |
| `pnpm run docs:dev`     | The documentation site                |

## Find your way around

| Folder      | What is inside                                                |
| ----------- | ------------------------------------------------------------- |
| `libs/`     | The source code, split into modules                           |
| `packages/` | The public entry points of the npm packages                   |
| `apps/`     | The documentation site, two Storybooks and a test application |
| `tests/`    | Integration, architecture and package tests                   |
| `docs/`     | The handbook and internal documents                           |

Before you change a feature, read its [handbook chapter](docs/handbook/README.md) and its tests. [Packages and boundaries](docs/handbook/packages-and-boundaries.md) explains which module may use which. For names and terms, see the [glossary](CONTEXT.md).

Code comments may mention old decision records, such as `ADR 0044`. The [index](docs/decisions/README.md) shows which chapter replaced each one.

## Make the change

1. For behaviour, write the test first and see it fail for the right reason.
2. Change the code until the test passes.
3. If you add a test for behaviour that already works, safely disable the protection, check that the test notices and restore it.
4. If people will use the library differently, update the [guide](apps/docs/src/content/docs) in English and [Russian](apps/docs/src/content/docs/ru). Raise `revision` to the same number on both pages. If you can't write one of the languages, say so in the pull request.
5. If the reason or a rule changed, edit the handbook chapter.

Don't weaken, skip or remove a test to make a change pass. If your change conflicts with a test or a rule, pause the disputed part and show both sides in the issue.

[How we test](docs/handbook/how-we-test.md) helps you choose the kind of test.

## Check the change

Start with the quick checks: format, lint, types, requirement links, package boundaries and unused code.

```bash
pnpm run check:static
```

Run tests in Docker, so that fonts and browsers match CI. Choose the test files close to your change. This runs one integration test file:

```bash
docker compose -f tools/ci-linux/compose.yaml run --build --rm --entrypoint pnpm tests exec vitest run --project integration tests/integration/export.test.ts
```

This runs one browser test file:

```bash
docker compose -f tools/ci-linux/compose.yaml run --build --rm --entrypoint pnpm tests exec vitest run --project "browser (chromium)" apps/storybook-grid/stories/__tests__/visual/export.test.tsx
```

The first run takes longer, because Docker builds the image. You don't need to run the whole suite: CI does that for every pull request.

If you changed how something looks or reacts, also try it in Storybook with the mouse and the keyboard, in the light and dark themes.

## Open a pull request

- Keep it to one purpose. Send unrelated fixes separately.
- Write commit messages in the [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) style, such as `fix(plugins): keep the filter when the page changes`.
- Link the issue where the behaviour was agreed.
- Use the [completion criteria](docs/handbook/how-we-decide.md#verification). Link each change to evidence and identify missing checks.
- For a visible change, add pictures from before and after.
- Don't add a dependency without agreeing on it in an issue first.

A maintainer reviews and merges the pull request. Maintainers also prepare the [releases](docs/handbook/how-we-release.md) and the changelog.

## Working with an AI agent

The same process applies. Agents read their instructions from [`AGENTS.md`](AGENTS.md), and the skills in [`.agents/skills`](.agents/skills) describe the steps for each kind of task. The `quarelle-change` skill covers changes to behaviour, bugs and rules.

Read the result yourself before you send it, and be ready to explain it.

## License

Quarelle uses the [MIT license](LICENSE).
