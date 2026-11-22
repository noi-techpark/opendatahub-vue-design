---
description: 'Access tier with its price and the limits and features it includes.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A `<section>` with the `name` as an `<h3>`. When `current` it has `aria-current="true"`, a heavier border and a badge (`currentLabel`, default "Your level"), so the level is not told apart by the border alone.
- The rows are a `<dl>`. A boolean value is an icon hidden from assistive technology plus visually hidden text from `includedLabel` ("Included") or `notIncludedLabel` ("Not included"); a string value is plain text.

## Responsive

No layout change. It fills its container's width and height, so cards in a grid line up.
