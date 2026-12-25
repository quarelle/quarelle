# Principles and tokens

**In short:** the UI Kit is a small set of controls that work with or without the table. Their look comes from three levels of CSS variables, so an app can change one colour for everything or one size for one control.

## The problem

The kit began as the buttons and checkboxes inside our table. Apps then wanted the same controls in their own forms, and found that the kit still belonged to the table. A setting for table cells changed the text of a checkbox. Making a button taller also made the fields taller. A page with italic text made our fields italic.

The colours had a problem of their own. The same fallback was repeated in about forty variables, and each control had its own shade for hover.

## What we decided and why

**Variables have three levels.** Each level uses only the level above it.

| Level     | Prefix        | What it says                       | Example                 |
| --------- | ------------- | ---------------------------------- | ----------------------- |
| Raw value | `--qrl-ref-`  | A colour or a size without meaning | `--qrl-ref-neutral-900` |
| Role      | `--qrl-sys-`  | What the value is for              | `--qrl-sys-accent`      |
| Part      | `--qrl-comp-` | Where the role is used             | `--qrl-comp-tooltip-bg` |

Light and dark themes differ only on the level of roles. The variables of an existing shadcn theme are read there too, and nowhere else. An app changes roles and parts, and leaves the raw values alone.

**Shades are mixed, not chosen.** Hover and selection are a small part of the text colour over the background. When the app changes its colours, these shades follow.

**A shared default, a separate setting.** A button, a field and a select have the same height at first, because they often stand in one row. But each has its own variable, so changing one leaves the others as they were. The same is true for corners, faded states, layers of popovers, and error colours. The cost is more variables to learn.

**Inner corners follow outer ones.** A rounded box inside another looks wrong when both have the same radius. The outer radius is counted from the inner one and the gap between them.

**A control brings its own text style.** It doesn't take the font, weight or slant of the page around it. Controls look the same in a form, in a popover and in the table.

**Accessibility comes from Base UI.** We add a look and a narrow set of props. Focus, roles and keys inside a control are hard to get right, and Base UI already solves them for many products.

**The kit doesn't know the table.** The theme is split in two files, one for the kit and one for the table, and no variable is defined in both. A control reads only the context that it needs.

**Movement explains a change.** It shows where a thing went. If there is no such question, the result appears at once. The state and the focus never wait for an animation, and with reduced motion there is none.

**A placeholder is silent.** A skeleton is only a picture, and the region that is loading says so. A spinner speaks only when the app gives it a name.

### What we rejected

- **One variable for controls that look alike today.** It is shorter, and it ties together things that an app wants to change apart.
- **Our own rules for focus and roles.** We would repeat the mistakes that Base UI has already fixed.
- **Publishing every inner component at once.** What we publish we must support. A component became public after a review of its use outside the table.

## What we changed our mind about

- **Variables had two unrelated prefixes and no levels.** Nobody could tell which one to change. We renamed all of them before the first release and kept no old names.
- **Fonts were inherited.** It worked on our own pages and broke on others.
- **The kit was the grid's inner folder.** Now it is a package that never imports the table.

## How we document a component

Each public component opens with a Playground, followed by one page with all its variants and states. Its guide starts with the task: when to choose this component, and when to choose another. Examples import only from the public package, so they work when copied. The [catalogue](../ui-kit/catalog.md) keeps controls for any page apart from the parts that make sense only in a table.

## Rules

| Rule                                                                        | Checked by                                                                                                            |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Part variables use roles only, and roles never use parts                    | [Theme tests](../../apps/storybook-grid/stories/__tests__/visual/theming-invariants.test.tsx), TI-06 and TI-06b       |
| Every role that depends on the theme has a dark value                       | [Theme tests](../../apps/storybook-grid/stories/__tests__/visual/theming-invariants.test.tsx), TI-07                  |
| Corners and font sizes in CSS come from variables                           | [Theme tests](../../apps/storybook-grid/stories/__tests__/visual/theming-invariants.test.tsx), TI-08, TI-09 and TI-10 |
| The kit's theme works without the table's                                   | [Theme tests](../../apps/storybook-grid/stories/__tests__/visual/theming-invariants.test.tsx), UIKB34 and UIKB35      |
| Buttons of one family share colours, corners and transitions                | [Family tests](../../apps/storybook-grid/stories/__tests__/visual/theming-contracts.test.tsx), TC-1 to TC-10          |
| The height of a button, a field and a select changes separately             | [Geometry tests](../../apps/storybook-ui/stories/__tests__/visual/field-geometry.test.tsx), IGT1                      |
| A control keeps its text style on any page                                  | [Typography tests](../../apps/storybook-grid/stories/__tests__/visual/typography.test.tsx), TYP1                      |
| Faded states have shared defaults and separate settings                     | [State tests](../../apps/storybook-grid/stories/__tests__/visual/state-opacity.test.tsx), SOP1                        |
| With reduced motion the final state appears at once                         | [Motion tests](../../apps/storybook-ui/stories/__tests__/visual/tag-motion.test.tsx), TGM4                            |
| Each public component has a guide, and examples import only public packages | [Story tests](../../tools/storybook/unit/uiStories.test.ts), UG4 and UG6                                              |
| A new variable has a meaning of its own and a place on one level            | Review                                                                                                                |
| Compare a new component with other kits before choosing its look            | Review                                                                                                                |

## Behaviour

Tests for [each basic control](../../apps/storybook-grid/stories/__tests__/visual/ui-components.test.tsx), [corners](../../apps/storybook-grid/stories/__tests__/visual/rounding.test.tsx), [layers](../../apps/storybook-ui/stories/__tests__/visual/popup-layers.test.tsx) and the [spinner](../../apps/storybook-ui/stories/__tests__/visual/spinner-ui.test.tsx) hold the details. The [guide to CSS variables](../../apps/docs/src/content/docs/customization/css-variables.mdx) is for app developers.

---

_Replaces 0017, 0019, 0249, 0255, 0259, 0274, 0305, 0309, 0333, 0334, 0335, 0337, 0338, 0339, 0340, 0390, 0398, 0400 and 0401._
