---
description: 'Quality figures as tiles or inline numbers, with the outcome of the objective rule.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A `<dl>`: each figure is a `<dt>` label followed by its `<dd>` value in the DOM (the value only appears above the label visually, through `flex-col-reverse`), so it reads label then value.
- `tone` colours the value but the text carries the figure. The rule outcome is a badge reading `metLabel` or `missedLabel` under a screen-reader-only term named by `stateLabel` (default "Status"); when `state` is undefined nothing is rendered.

## Responsive

With `variant="tiles"` the figures stack in one column below `sm` and sit in a three-column grid from `sm`; the `inline` variant is a wrapping row at every width.
