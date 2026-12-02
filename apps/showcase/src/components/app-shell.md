---
description: 'App frame: skip link, header with environment tag and actions, notice area, main region and footer.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- The skip link is the first focusable element and jumps to `<main id="main" tabindex="-1">`, so focus lands in the page. Its text is `skipLabel`.
- The header is an `AppHeader`: a `<header>` with a `<nav>` named by `navLabel`, the wordmark link named by `productName`, and a menu button named by `menuLabel`.
- `logoHref` is the destination of the logo in the header. The library has no default (it carries no production host): without it the logo is an image and not a link.
- The `actions` slot is rendered twice, once for the bar and once for the small-screen menu, so the content must work in both. The shell holds no text of its own; every label is a prop.

## Responsive

The header is full width with the page gutters. Below `md` the navigation moves into the menu drawer; below `lg` the `actions` follow. The environment tag stays beside the wordmark at every width. The shell fills the viewport height, so a short page keeps the footer at the bottom. With `fill` the shell is instead as tall as the window and never scrolls, nor does the window: `main` is a flex column filling the height below the header, for a map, a table or a split view whose parts scroll on their own. Each part that scrolls carries `overflow-y-auto` and `relative`, so it is the containing block of its absolutely placed content (a visually hidden input or table) and that content scrolls and clips with it; anything that still overflows the frame is clipped, never scrolled.
