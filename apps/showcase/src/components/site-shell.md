---
description: 'Site frame of the public pages: the platform header with navigation, links, Log in and Register or the account avatar, a full-width main region and a footer.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Same skip link, landmarks and menu button as `AppShell`, which it is built on; every label is a prop.
- `logoHref` is the destination of the logo in the header. The library has no default (it carries no production host): without it the logo is an image and not a link.
- `main` has no width of its own: each page chooses its container, as the discovery pages do.
- Log in and Register are links when given a destination and buttons that emit `signIn` and `register` otherwise.

## Responsive

Navigation moves into the menu drawer below `md`. The header actions (`header-actions`, the request button, Log in and Register) are in the bar from `lg` and in the drawer below it, so a language switch put in `header-actions` stays reachable at every width. The avatar and the bell stay in the bar; with `signOutLabel` the avatar opens a menu with the profile link and a sign-out entry that emits `signOut`.

`fill` makes the frame the window's height with the page as a flex column below the header, as in `AppShell`, for app pages such as a map or a table. The frame never scrolls: each part of the page that scrolls carries `overflow-y-auto` and `relative`.
