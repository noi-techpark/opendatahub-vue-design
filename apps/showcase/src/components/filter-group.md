---
description: 'Titled group of filter controls in the filter sidebar.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A `role="group"` named by its `title`, rendered as an `<h3>` linked through `aria-labelledby`, so the heading appears in the outline and also names the group.
- The `aside` text sits in the heading row but is outside the group's name; it is read as ordinary text, so put a link or count there with its own meaningful wording.
- The group contributes no keyboard behaviour; the controls in the default slot (checkboxes, chips) provide their own.

## Responsive

No layout change. The title and `aside` sit on one row (`justify-between`) at every width.
