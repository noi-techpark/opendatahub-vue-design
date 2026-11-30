---
description: 'Site header with logo, main navigation, notifications bell and account link; collapses to a drawer on small screens.'
exclude: [Tablet, Mobile, SignedInMobile]
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A `<header>` with a `<nav>` named by `navLabel` (default "Main", overridable). The current item has `aria-current="page"`, bold text and an accent underline, so it is not told apart by colour alone.
- The wordmark link is named by its own visible lines (`productName` split at "/"), so the name always contains the visible text. The logo `<img>` takes `logoAlt` and sits in a link to `logoHref` (same tab), so the alt text is the link's name. The library has no default for `logoHref`, because it must not carry a production host: pass the site of the product, and without it the logo is a plain image and not a link. `AppShell`, `SiteShell` and `AccountShell` pass it on.
- The menu button (named by `menuLabel`) has `aria-haspopup="dialog"` and `aria-expanded`; it opens a Drawer, a Reka UI Dialog that traps focus, closes on Esc and returns focus to the button. Following a link in it closes it.
- When signed in, the bell is a Reka UI Popover trigger (Esc closes it) named by `notificationsLabel` plus the count and `unreadLabel`; the visual badge is hidden from assistive technology. The avatar link is named "`accountLabel`: user name" by hidden text after the avatar, not by an `aria-label`, so the name contains the visible initials' context.
- With `signOutLabel` the avatar is a menu trigger (a non-modal Reka UI Dropdown Menu, so the page behind it is not hidden: Enter, Space or Arrow Down opens it, arrows move, Esc closes and returns focus) naming the person, with the profile link (`profileLabel`, to `accountHref` or `accountTo` through `linkAs`) and the sign-out entry, which emits `signOut`. Without `signOutLabel` the avatar stays a plain link to the account page.
- The `actions` slot is rendered twice, once for the bar and once for the menu, so the content must work in both.

## Responsive

The header is pinned to the top of the page (`position: sticky`, above the content and below drawers, dialogs and menus), also on small screens. Its height is the custom property `--odh-header-height` (65px, from `tokens.css`): a sticky sidebar or panel puts `top-[var(--odh-header-height,65px)]` under it, and `StickyToolbar` does so for a bar of page actions, and the Tailwind preset adds that height to `scroll-padding-top` of pages that contain it, so a jump to `#main` or a section anchor does not land under it.

Below `md` the `navItems` are not in the bar: they move into the menu drawer, opened by the menu button. From `md` they sit inline next to the wordmark; each link is as tall as the bar, so its label is centred in it, and the underline of the current or hovered item is drawn on the bar's bottom edge without taking room from the label.

From `lg` the `actions` slot (`placement="bar"`) also joins the bar, a divider appears and the menu button is hidden. Between `md` and `lg` the menu button still opens the drawer, which then holds only the `actions` (`placement="menu"`).

The bar spans the full width with the page gutters (`containerPadding`), so the wordmark stays at the left edge on every page, also next to a full-width rail layout.

The bell and the avatar stay in the bar at every width; the bell popover is at most 380px wide and keeps a 16px margin to the viewport.
