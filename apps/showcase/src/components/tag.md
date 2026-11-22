---
description: 'Compact uppercase label for access, status and category, with seven tones.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Non-interactive `<span>` whose slot text is the whole message. `success`, `warning` and `danger` tint the tag, so keep the status itself in the text ("Failed", not just a red tag).
- Text is uppercased with CSS, so screen readers read it as written.

## Responsive

No layout change. It never exceeds its container's width.
