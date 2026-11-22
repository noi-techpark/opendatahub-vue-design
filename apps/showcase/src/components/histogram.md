---
description: 'Small bar chart of relative frequencies, decorative unless given a label.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Without `label` the chart is `aria-hidden`, which suits a sparkline beside a number; with `label` it is `role="img"` named by that string, which must state the takeaway in words because the bars themselves are not exposed. It is a user-facing string, pass a translation.
- Bars are a single colour and every bar keeps a 4% minimum height, so zero values stay visible; the chart is not interactive.

## Responsive

No layout change. It fills its container's width and the bars share it equally; only the height depends on `size`.
