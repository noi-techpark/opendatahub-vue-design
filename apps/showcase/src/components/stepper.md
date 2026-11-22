---
description: 'Progress through a multi-step flow, horizontal from md and vertical below it.'
exclude: [Mobile]
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- An `<ol>` of steps; the step in progress has `aria-current="step"`. `label` names the list: set it when the page has several processes or the purpose is not obvious.
- Markers and connector lines are decorative and hidden from assistive technology. Done and pending steps differ visually by a filled marker and muted text, and for assistive technology only by the date versus the `placeholder` under the label, so give reached steps a `date`.

## Responsive

Below `md` the steps stack vertically: marker on the left, the connector running down between steps. From `md` they sit in one row of equal-width steps, the marker above the label and the connector running horizontally.
