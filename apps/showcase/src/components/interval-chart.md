---
description: 'Bars of the time between updates against a threshold line.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- The bars are wrapped in `role="img"` named by the required `label`, so they are not exposed one by one; the label must say in words what the chart shows and whether the threshold was exceeded. It is a user-facing string, pass a translation.
- Bars above the threshold turn red, but they also stand taller than the threshold line, so the breach does not depend on colour alone. The line is `aria-hidden`.
- `startLabel`, `thresholdLabel` and `endLabel` are real text in a `<figcaption>` and are read.

## Responsive

No layout change. It fills its container's width at a fixed height of 8rem; the three captions share the width in equal columns.
