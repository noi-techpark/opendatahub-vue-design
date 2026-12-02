---
description: 'Filter sidebar beside results; below lg the filters open in a drawer behind a button.'
exclude: [Tablet, Mobile]
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- From `lg` the filters sit in an `<aside>` named by `filtersLabel` (default "Filters", overridable).
- Below `lg` a button with the same text opens the filters; it has `aria-haspopup="dialog"` and `aria-expanded`, and `filterCount` is appended to its name ("Filters (2)"). Its icon is hidden from assistive technology.
- The drawer is a Reka UI Dialog titled `filtersLabel`: it traps focus, closes on Esc, the overlay or the `applyLabel` button, and returns focus to the button.
- Filters are mounted in one place only, so controls and ids are never duplicated between sidebar and drawer.

## Responsive

The layout is chosen in script on `(min-width: 1024px)` (`lg`), so the filters are mounted in one place only and their controls are never duplicated.

- **lg and up**: the filters sit in a sidebar flush with the left edge beside the results, which fill the rest of the width (the layout is never centred), 300px wide (220px with `compact`), or are removed with `filtersHidden` to give the results the full width.
- **Below lg**: no sidebar; the results take the full width, with a "Filters" button on top (showing `filterCount`) that opens the same filters in a left drawer closed by the `applyLabel` button. The button's gutters are `px-4`, `px-6` from `sm`; the results column has no gutters of its own, so give it the page's.

With `fill` the layout fills the height of a flex column, such as AppShell's `fill` content: the sidebar scrolls on its own and is the containing block of its absolutely placed content, so a visually hidden control never lengthens the frame, and the results column is a flex column whose child takes `min-h-0 flex-1` to scroll in turn.
