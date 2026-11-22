---
description: 'Category with its dataspace, dataset count and example datasets.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- An `<article>` whose only interactive element is the title link inside an `<h3>`; `stretchedLink` stretches it over the whole card and draws the focus ring on the card edge.
- The letter badge and the "Open category" call to action are `aria-hidden`, since the title link already names the target; `openLabel` is a plain decorative string.
- The examples `<ul>` is named by `examplesLabel`, and an example that sits in two categories says so in text (`alsoInLabel` + category), not by styling alone. Pass translations for both labels.

## Responsive

No layout change. The card fills the width and height of its container, and the example rows share the line with their "Also in" chip.
