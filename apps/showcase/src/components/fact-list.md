---
description: 'Compact or wide list of labelled facts, such as the endpoints of a dataset.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Renders a `<dl>` with `<dt>` terms and `<dd>` values as direct children, so assistive technology announces term/definition pairs; pass real labels and values.
- The `value` slot replaces only the value text: whatever it draws (a link, a copy button) must carry its own accessible name. The optional `note` stays in the same `<dd>`.
- `strong` is bold and `mono` a monospace face; neither carries meaning by colour.

## Responsive

- `wide`: below `sm` the label sits above its value; from `sm` they sit in two columns, a 168px label column and a flexible value column.
- `compact`: always two columns with a 104px label column.
