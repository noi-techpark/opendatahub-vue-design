---
description: 'Centred card layout for login, registration and password screens.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Renders the page as a `<main>` landmark, so do not nest another `<main>` around it.
- `title` is the page's `<h1>`. The built-in logo is an `<img>` named by `logoAlt` (default "Open Data Hub", overridable); a custom `logo` slot supplies its own alt text.
- The `footer` slot sits inside a `<p>`: put only inline content, such as a link, in it.

## Responsive

- **Below sm (640px)**: the form fills the screen on the plain surface, with `px-5` padding and no card frame, so nothing is cramped on a phone.
- **From sm**: the form becomes a card (border and rounded corners, `px-9` padding) centred on a muted page background, at most 460px wide.
