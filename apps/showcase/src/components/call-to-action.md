---
description: 'Closing band with a title, a sentence and actions.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Renders a `<section>` whose `title` is an `<h2>`; the section has no accessible name, so it is not announced as a landmark.
- `actions` are whatever links or buttons you pass, each needing its own text. They follow the text in DOM order, which is also the reading and tab order.

## Responsive

- **Below lg (1024px)**: the text and the `actions` stack, actions below the text and wrapping when they do not fit. Padding is `p-6`, `p-8` from `md`.
- **From lg**: text on the left, actions on the right on one row, centred vertically, so the text keeps its measure and the buttons do not shrink.
