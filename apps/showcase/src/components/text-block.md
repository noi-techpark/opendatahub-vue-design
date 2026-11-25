---
description: 'A short paragraph of plain text, shown exactly as written.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

For text a person types, such as a note on a dashboard. It reads no markup, so a `<` stays a `<` and nothing typed can add an element or run a script; line breaks are kept.

## Accessibility

- One `<p>`, so a screen reader reads it as a paragraph. The text is the content: there is no label to translate.
- The body colour is 7:1 on the surface; the `muted` tone is 4.5:1 or better.

## Responsive

The paragraph is capped at the prose measure (`max-w-measure`, 70ch) and wraps; a long word breaks instead of widening the page.
