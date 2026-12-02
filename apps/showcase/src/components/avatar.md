---
description: 'Initials in a circle for a person, team or provider, in three sizes and tones.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Without `label` the avatar is `aria-hidden`: it is decorative and the adjacent name must identify the person. With `label` it becomes `role="img"` named by that string, which is user-facing, so pass a translation.
- The initials are plain text in a `<span>`, so the avatar does not rely on colour: `success`, `dark` and `outline` tones differ only in fill and border.

## Initials

`initialsOf(name)` gives the letters for a name: the first letters of its first and last word (`Anna Maria Bauer` is `AB`), so every app draws the same avatar for a person.

## Responsive

No layout change. Sizes are fixed at 34px, 38px and 40px and the avatar never shrinks.
