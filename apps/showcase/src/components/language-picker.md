---
description: 'Compact dropdown with a globe and the language code, to choose the display language of an app from its header.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Usage

Put it in the `actions` slot of `AppHeader`, `AppShell` or `SiteShell` and pass `block` for the `menu` placement, where it stacks in the small-screen drawer. The closed control shows the code ("DE"); the list shows the names in their own language ("Deutsch"), so a reader who cannot read the current language can still find theirs.

## Accessibility

- Built on `Select`: a combobox named by the required `label` as a visually hidden label, with the full language name read out beside the code.
- On touch screens it keeps the operating system's picker, which lists the language names.

## Responsive

No layout change. It fits its content, or its container with `block`.
