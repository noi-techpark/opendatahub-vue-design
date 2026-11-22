---
description: 'Tab-styled navigation between pages, using links and aria-current instead of panels.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A `<nav>` named by `label` (required) with a list of plain links; each tab is a full page navigation, not an ARIA tab. Tab moves between the links and there are no arrow-key shortcuts.
- The current tab has `aria-current="page"`, dark text and an accent underline. `count` is read as part of the link's name ("Datasets 47").
- Tabs are at least 44px high.

## Responsive

No breakpoint classes: the tabs never wrap, so when they are wider than the container the strip scrolls sideways, and the current tab is scrolled into view on mount.
