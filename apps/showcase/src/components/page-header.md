---
description: 'Page title with count, description, breadcrumb and actions.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- `title` renders as the page's `<h1>`; pass `level` 2 for an `<h2>` when a parent already has the `<h1>`.
- `count` is inside the heading, so it is read with the title ("Saved queries 14").
- Pass a `Breadcrumb` to the `breadcrumb` slot; it brings its own navigation landmark.

## Responsive

- **Below sm (640px)**: the title is `text-title`; from `sm` it grows to `text-title-xl`.
- **Actions**: the title and `actions` share a row while they fit and wrap below the title when they do not, at any width; `actions` themselves wrap too. The title may shrink and break, the actions never do.
- The description keeps the prose measure and does not change.
