---
description: 'Titled row of platform statistics.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- The band is a `<section>` named by `title` (`aria-label`), so it is a navigable region, and `title` is also drawn as its `h2`. A newline in `title` only breaks the visual line.
- Figures are a `<dl>`: each value is drawn above its label with `flex-col-reverse`, while the DOM order stays label then value.
- Text is `primary-on` on the `primary` background; the left rule on each figure is decoration only.

## Responsive

Below `lg` the title stacks above the figures, which sit two per row. From `lg` the title is a fixed 282px column on the left of a row with the figures in four columns, and vertical padding grows from 32px to 40px. The side padding follows the shared page container.
