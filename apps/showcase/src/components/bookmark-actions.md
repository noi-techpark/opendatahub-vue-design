---
description: 'Bookmark toggle that reveals the notification chooser once a dataset is bookmarked.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Bookmarking is two buttons swapped in place: "Bookmark" (no `aria-pressed`) and, once set, `bookmarkedLabel` with `aria-pressed="true"`, a heavier border and a different icon, so the state is in the text as well as the styling. Both labels are props.
- The Notifications button only exists while bookmarked and a `notifications` slot is given. It is a Reka `Popover` trigger (`aria-expanded`, opens a `dialog`): focus moves into the content, Esc or an outside click closes it and focus returns to the trigger. It is not modal, so focus is not trapped.
- The `notificationCount` badge is plain text inside the button name, so it is read as part of it; it is omitted at 0.

## Responsive

No layout change. The buttons wrap onto a second line when the container is narrow, and the popover is `min(92vw, 448px)` wide so it never exceeds the viewport.
