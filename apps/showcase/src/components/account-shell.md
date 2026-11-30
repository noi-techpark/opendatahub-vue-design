---
description: 'Account area frame: header, account navigation sidebar and content; the sidebar becomes a drawer below lg.'
exclude: [Tablet, Mobile]
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- The content is wrapped in `<main>`, so do not nest another `<main>`. The header is an `AppHeader`, with its navigation, menu button, bell and avatar link; give `signOutLabel` and the avatar becomes a menu with the profile link and a sign-out entry that emits `signOut`. The close icons of both drawers are named by `closeLabel`.
- `logoHref` is the destination of the logo in the header. The library has no default (it carries no production host): without it the logo is an image and not a link.
- From `lg` the sidebar is an `AccountNav` landmark named by `sidebarLabel` (default "Account", overridable). The header stays pinned at the top; the sidebar is pinned under it, as tall as the rest of the viewport, and scrolls inside itself when its content is longer.
- Below `lg` a button named by `currentLabel` opens the sidebar; it has `aria-haspopup="dialog"` and `aria-expanded`. The drawer is a Reka UI Dialog titled `sidebarLabel`: it traps focus, closes on Esc and returns focus to the button. Following a link inside it closes it.
- The skip link (`skipLabel`) targets `<main id="main">`. The `environment` slot draws the environment tag beside the wordmark and `notices` sits between the header and the sidebar.
- The sidebar is mounted in one place only, so its links and landmark are never duplicated.

## Responsive

The layout is chosen in script on `(min-width: 1024px)` (`lg`), so the sidebar is mounted in one place only.

- **lg and up**: a fixed 264px sidebar with `AccountNav` flush with the left edge, and the content fills the rest of the width; the shell is never centred, so on wide screens the rail stays anchored to the left. The header shows its navigation from `md` and its `header-actions` from `lg`.
- **Below lg**: no sidebar; a bar under the header holds a button named by `currentLabel` that opens the same navigation in a left drawer, so the content gets the full width. The header collapses its actions into its menu button.
- **Content padding**: `px-4` below `sm` (640px), `px-6` from `sm`, `px-10` from `lg`; vertical padding grows at `md`.
