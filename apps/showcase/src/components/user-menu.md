---
description: 'Sign-in button for a visitor, or the signed-in person with their tools, account link and sign-out.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Anonymous visitors get a primary button; it emits `signIn`.
- In the bar the person is an avatar and a name beside an `ActionMenu` trigger named by `menuLabel`; tools and the account are real links (`<a href>`), so they open in a new tab, and Enter on a highlighted item follows the link. Sign-out is the last item and emits `signOut`.
- In the small-screen drawer it is a `<nav>` named by `menuLabel` with a "signed in as" line, an eyebrow above the tools, and full-width links and buttons.
- Only `http:` and `https:` tool URLs are drawn; any other scheme (`javascript:`, `data:`) or a URL that does not parse is dropped, so a tool list that comes from outside cannot run script.

## Responsive

Use the `placement` the header gives its `actions` slot: `bar` on large screens, `menu` inside the drawer below `lg`.
