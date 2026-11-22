---
description: 'Row of the credentials list: a token''s name, its meta line and an optional warning.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Renders a plain `<div>`, not a list item or a link: wrap it in an `<li>` and a link or button as needed.
- The key icon is hidden from assistive technology. `metaTone="danger"` only recolours the meta text, so put the status in the words themselves ("expires in 9 days").

## Responsive

No layout change. A long name wraps rather than truncates and the meta text stays right-aligned.
