---
description: 'List of notifications with unread markers and a link to all of them.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Semantic structure: the `title` is an `<h2>` and the items are an `<ul>` of `<li>`.
- Unread items are not marked by colour alone: they are bold, have an accent dot (`aria-hidden`) and carry visually hidden text `unreadLabel:` before the title for screen readers. The header also shows `N unreadLabel` when `unreadCount` is above 0.
- An item with `href` is a link (through `SmartLink`) with the shared focus ring and a hover background; without `href` it is a plain, non-focusable `<div>`.
- `title`, `unreadLabel` and `viewAllLabel` are user-facing strings with English defaults; pass translations. The footer link goes to `viewAllHref`, which defaults to a `#` placeholder.

## Responsive

No layout change. It fills its container's width; long titles and details wrap.
