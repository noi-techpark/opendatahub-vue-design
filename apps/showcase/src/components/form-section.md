---
description: 'Titled block of fields with an optional note beside the title.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A `<section>` named by its `title` (an `<h2>`) through `aria-labelledby`, so it is exposed as a `region` landmark; use it for a few meaningful sections rather than every group of fields.
- The `aside` is a plain `<p>` and is not part of the name.

## Responsive

No layout change; the padding is `p-4` below `sm` and `px-[21px] py-5` from `sm`. The `aside` wraps below the title when the two do not fit on one row.
