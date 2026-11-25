---
description: 'One prominent button link on a bordered surface, with an optional title above and note below.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

A single shortcut: the button is the link, and it opens in a new tab unless `external` is off, the title and the note only say where it goes. It fills the height its container gives it and centres its content.

## Accessibility

- The button is one anchor named by its visible label; the arrow after it is decorative.
- Without an `href` the button is a real disabled `<button>`, not a link that goes nowhere.
- The title is a paragraph, not a heading, so it does not change the document outline of the page it sits on.

## Responsive

The label truncates with an ellipsis instead of wrapping, and the title and note wrap. The button keeps the 44px touch target on coarse pointers.
