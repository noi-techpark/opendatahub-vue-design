---
description: 'Bar of page actions that stays pinned under the app header while the page scrolls, and stops at the end of its content.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Usage

Place it inside the block of content it acts on, as a direct child of that block's column. It sticks to the lower edge of the header (`--odh-header-height`) and stacks under it, so it never covers the header, and it leaves with its block instead of following the page to the footer. Do not nest it in an element that clips overflow: that makes the nearest scrolling ancestor, not the page, its sticking area.

## Accessibility

- Exposes `role="toolbar"` named by the required `label`.
- Put the buttons in the default slot and the ones that finish the task, such as Cancel and Save, in `actions`, the primary one last. A status line that changes belongs in a live region of its own, not in `status`.

## Responsive

The buttons wrap onto further lines on narrow screens; the actions keep to the end of the last line.
