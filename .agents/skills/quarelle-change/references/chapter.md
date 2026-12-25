# Шаблон главы handbook

Пишите по-английски, простыми словами, для читателя вне проекта. Ориентир — 600–900 слов. Числа и утверждения сверяйте с источником. Номера ADR в тексте не нужны, перечислите их в последней строке.

```md
# <Topic>

**In short:** <the main idea in one or two sentences>

## The problem

<What made this difficult. Start from what a user or an app developer needs.>

## What we decided and why

<Each decision with its reason and its cost.>

### What we rejected

<The alternative and why it lost.>

## What we changed our mind about

<The first approach, what happened, what we do now. Leave the section out if nothing changed.>

## Rules

| Rule                      | Checked by                               |
| ------------------------- | ---------------------------------------- |
| <rule for other features> | <type, lint rule, shared test or Review> |

## Behaviour

<Links to the tests and the user guide.>

---

_Replaces <old records>._
```
