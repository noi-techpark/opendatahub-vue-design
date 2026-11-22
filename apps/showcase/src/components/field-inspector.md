---
description: 'Accordion of field statistics: distinct, null, top values and distribution.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Each field panel is a Reka `Accordion` (multiple open): the trigger is a button inside an `<h3>` with `aria-expanded`; Up/Down/Home/End move between triggers and Enter or Space toggles. Its name is the field id plus the type badge text; the chevron is `aria-hidden`.
- Fields are added from a native `<select>` named "Add field" (fixed English; `addLabel` is only its placeholder option) and removed with the chip button, named `Remove filter: <id>`. The panel disappears on removal and focus is not moved.
- A numeric histogram is `role="img"` named by `histogramCaption`. The value table has `scope="col"` headers and its percentage bar is `aria-hidden`, since the figure is printed beside it; the table scrolls sideways but is not itself focusable.
- "Show all" is a real button that fires `show-all` with the field id.

## Responsive

No layout change. The chips and the add-field select wrap, and each value table keeps a 420px minimum width and scrolls sideways inside its panel.
