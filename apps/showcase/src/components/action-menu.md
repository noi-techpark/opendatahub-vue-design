---
description: 'Menu of actions opened from a button, for row and card actions.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- The trigger is a native `<button>` from Reka UI's DropdownMenu with `aria-haspopup`/`aria-expanded`; its accessible name and tooltip come from the required `label` prop, which is a user-facing string and overridable. Name the row it acts on ("Actions for Thesis notebook").
- Reka UI supplies the keyboard model: Enter, Space or Arrow Down opens the menu, arrow keys and typeahead move between items, Esc closes it and returns focus to the trigger.
- An item with an `href` is a real link (`<a>`): it opens in a new tab with a middle click or the context menu, Enter on it follows the link, and `select` still fires once. A disabled item ignores its `href` and is not a link.
- Disabled items are skipped by keyboard navigation and dimmed; destructive items (`tone: 'danger'`) are also set in bold, so the warning is not conveyed by colour alone.
- The three-dot icon is `aria-hidden`. The trigger is 32px and grows to a 44px hit area on coarse pointers, where items also reach the 44px minimum height.

## Responsive

No layout change. The menu is aligned to the trigger's end edge and Reka UI keeps it inside the viewport.
