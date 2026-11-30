---
description: 'Header of a dataset page: breadcrumb, badges, title, description and actions.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Renders a `<header>` whose title is the page's `<h1>`; use it once per page.
- The `tabs` are a `TabNav`: an internal `href` navigates through the link component the app registers with `provideLinkComponent`, without a page load.
- The breadcrumb, badges and actions are slots and carry no landmark of their own: pass a real `Breadcrumb` (its own `<nav>`) and buttons with their own names.

## Responsive

Below `lg` the actions stack under the title block; from `lg` they sit to the right of it, top-aligned with a wider gap. The title steps up in size at `sm` along with the description and the bottom padding, and badges wrap.
