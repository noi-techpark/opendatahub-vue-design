---
description: 'Trail of parent pages, with an optional back button before it.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A `<nav>` named by `label` (default "Breadcrumb", overridable) with an `<ol>`. The last item is a `<span aria-current="page">` and never a link, even when it has an `href`.
- The "/" separators are hidden from assistive technology.
- The optional back button (`backHref`) is a link named and titled by `backLabel`; its arrow is decorative and its hit area grows to 44px on coarse pointers.

## Responsive

No layout change. The trail wraps onto further lines when it does not fit its container.
