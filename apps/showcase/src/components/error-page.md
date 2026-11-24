---
description: 'Page layout for a failure inside the app, announced to assistive technology, with retry and a link home.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- The page is a `role="alert"` region, so a screen reader announces it as soon as it replaces the content; the title is its level 1 heading.
- The retry is a button that emits `retry`; the way home is a link.

## Responsive

The two actions wrap onto separate lines when they do not fit.
