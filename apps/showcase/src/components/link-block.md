---
description: 'Body of a link widget: an optional description, one prominent button link and an optional note, padded like the other widget bodies.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

A single shortcut: the button is the link, and it opens in a new tab unless `external` is off; the description and the note only say what it is for and where it goes. Put it in a `WidgetFrame`, which draws the border and the title: it has neither of its own. With a description the button sits at the bottom of the height the container gives it.

## Accessibility

- The button is one anchor named by its visible label; the arrow after it is decorative.
- Without an `href` the button is a real disabled `<button>`, not a link that goes nowhere.
- The description and the note are paragraphs, not headings, so they do not change the document outline of the page they sit on.

## Responsive

The label truncates with an ellipsis instead of wrapping, and the description and note wrap. The button keeps the 44px touch target on coarse pointers.
