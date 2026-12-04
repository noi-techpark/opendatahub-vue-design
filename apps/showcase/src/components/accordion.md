---
description: 'Items that open and close in place: a bordered stack (FAQ, an Advanced section) or an inline Details toggle in a list row.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Usage

- `bordered` for content that is secondary on its page but read as a list of its own: an FAQ, the rarely changed fields of a form folded under "Advanced". Keep the fields everyone fills in outside it.
- `inline` for a short "Details" toggle inside a row of a dense list, such as a changelog entry; one item per row.
- Prefer `Tabs` when the items are alternative views of the same thing, and a page section when the content is what people came for.

## Accessibility

- Built on the Reka UI Accordion primitive: each trigger is a `<button>` with `aria-expanded` and `aria-controls`, and each content is a `region` named by its trigger. Enter and Space toggle an item; with focus on a trigger, the arrow keys, Home and End move between the triggers of the same accordion.
- `headingLevel` wraps each trigger in a heading of that level, so FAQ questions appear in the page outline. Leave it out for an "Advanced" section or an inline toggle, which are not headings.
- `meta` is read as part of the trigger's name ("Formats 6 formats"), so word it to make sense there. The chevron is decorative.
- Closed content stays in the document, hidden until found: the browser's find-in-page opens the item that holds the match, and form fields inside keep their state.
- Triggers use the shared focus ring; a bordered trigger is at least 44px high, an inline one grows to 44px on touch screens without changing its drawn size.
- The height animation runs only without `prefers-reduced-motion`; with it, items open and close at once.

## Responsive

No breakpoint classes. A bordered trigger fills its column: a long label wraps beside the chevron and the meta stays on the right. An inline toggle is as wide as its text.
