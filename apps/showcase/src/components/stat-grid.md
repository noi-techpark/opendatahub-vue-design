---
description: 'Grid of large figures with labels.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Renders a `<dl>`; each figure is a `<dd>` drawn above its `<dt>` label with `flex-col-reverse`, while the DOM order stays label then value, so it is read as "datasets, 240+". Pass the formatted value and a self-explanatory label.

## Responsive

No layout change. It is always two columns.
