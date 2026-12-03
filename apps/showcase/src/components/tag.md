---
description: 'Compact uppercase label for access, status and category, with seven tones.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Usage

A tag may start with an icon (an `svg`, such as a lock): the tag sizes it to the line (12 px), keeps it apart from the text and is vertically aligned to the middle of its line, so every boxed tone is the same height (22 px) and a tag with an icon sits level with one without, in a flex row and in list items of a wrapping list alike. Mark the icon `aria-hidden`; the text carries the meaning.

## Accessibility

- Non-interactive `<span>` whose slot text is the whole message. `success`, `warning` and `danger` tint the tag, so keep the status itself in the text ("Failed", not just a red tag).
- Text is uppercased with CSS, so screen readers read it as written.

## Responsive

No layout change. It never exceeds its container's width.
