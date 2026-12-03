---
description: 'Code block with optional tabs, line numbers, status text and copy.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

`copyIconOnly` draws the copy button as the icon alone (see `CopyButton`'s `iconOnly`), named by `copyLabel`.

## Accessibility

- With `tabs` it uses Reka UI Tabs: the tab list is named by `label`, arrow keys move between tabs (roving tabindex) and each panel is tied to its tab with `aria-controls`/`aria-labelledby`. Without tabs `label` is a visible caption, or `sr-only` with `hideLabel`.
- Each code block is a focusable `role="region"` named by its tab label (or `label`), so keyboard users can tab into it and scroll long lines with the arrow keys.
- Line numbers are an `aria-hidden`, non-selectable gutter, so screen readers and copied text get only the code; the copy button (`CopyButton`, `copyLabel`, `copiedLabel` and `copyFailedLabel` are overridable) copies the active block only.
- The `status` text is not a live region; if its change must be announced, do it in the host.

## Responsive

No breakpoint-specific layout. The header bar wraps, so the status and copy button drop under the tabs when the width runs out; the tab list scrolls sideways if the tabs do not fit. Code lines never wrap: each block scrolls horizontally.
