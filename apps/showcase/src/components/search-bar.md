---
description: 'Search field with a sort selector for result lists.'
exclude: [Mobile]
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A `<form role="search">`: Enter in the field or the submit button emits `submit` with the query. The field uses `enterkeyhint="search"` for mobile keyboards.
- The field has no visible label; its accessible name is `inputLabel` (default "Search"). The sort `<select>` is named by `sortLabel`; the visible `sortPrefix` is `aria-hidden`. Pass translations for `inputLabel`, `submitLabel`, `sortLabel` and `sortPrefix`.
- `placeholder` is a hint only and does not name the field. The leading search icon is decorative.
- Changing the sort changes `sort` but does not submit.
- While the field holds text, a clear button inside its right edge, named by `clearLabel` (default "Clear the search"), empties it; Escape in the field does the same. Both keep the focus in the field and emit `clear`, not `submit`: a page that keeps the query in its URL removes it on `clear`. Escape in an empty field does nothing.

## Responsive

Below `sm` the form wraps: the field and the submit button share the first row, and the sort selector drops to its own full-width row below. From `sm` the form is one non-wrapping row, with the sort selector at its natural width after the button.
