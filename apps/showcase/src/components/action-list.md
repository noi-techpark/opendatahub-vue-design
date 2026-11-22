---
description: 'List of large links with icon, title and description, for next steps.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Each row is a `<button type="button">`, or a link through `SmartLink` when the item has `href`; `select` fires on click for both, so a link row can navigate and run code.
- The row's accessible name is its title and description. The item icon and the trailing arrow are hidden from assistive technology.
- Rows are at least 44px high on coarse pointers.

## Responsive

No layout change. It fills its container's width and the row text wraps.
