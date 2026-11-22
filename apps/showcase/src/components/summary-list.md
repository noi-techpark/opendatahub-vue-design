---
description: 'Label and value pairs, as a panel or plain, optionally stacked.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Renders a `<dl>` with a `<dt>`/`<dd>` pair per row (each pair wrapped in a `div`), so assistive technology announces term/definition pairs; pass real labels and values.
- The `value` slot replaces only the value text: a tag or link drawn there must carry its own accessible name, and a row without `value` or slot renders an empty `<dd>`.
- In the `panel` variant labels are uppercased with CSS, so they are still read as written.

## Responsive

Below `sm` each label sits above its value; from `sm` they sit in two columns (158px label column in `panel`, 150px in `plain`). `stacked` keeps the label above the value at every width. The `panel` variant also grows its padding from 16px to 20px at `sm`.
