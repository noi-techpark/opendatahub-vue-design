---
description: 'Counts of validator errors, warnings and info notices.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Each pill shows "2 E", "3 W", "0 I" visually (`aria-hidden`) and a screen-reader-only "2 errors" next to it, so the letters never have to be decoded. Pass `labels` translations; pluralisation is the host's job.
- Severity is not by colour alone: the E, W or I letter and the number are always shown, and zero counts keep a neutral fill. It is not a live region, so a changing count is not announced.

## Responsive

No layout change. It is an inline element that keeps its own width.
