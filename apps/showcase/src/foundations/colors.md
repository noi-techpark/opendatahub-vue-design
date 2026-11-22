---
title: Colors
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

# Colors

Colours are CSS custom properties in `tokens.css`, stored as space-separated RGB channels so that
Tailwind can add an opacity: `bg-ink/10` compiles to `rgb(var(--color-ink) / 0.1)`. The Tailwind
preset names them by role, so components never contain a hex value.

```css
/* tokens.css */
:root { --color-ink: 31 33 37; }
```

```html
<p class="text-ink-muted">Secondary text</p>
<div class="bg-surface-sunken border border-line">…</div>
```

A host app can retheme the library by redefining the variables; nothing else changes. The
swatches below are rendered from the current `tokens.css` and preset.

<ColorTokens />

## Using colour

- Pair every `*-soft` fill with its solid counterpart for the text: `bg-success-soft text-success`.
- Never convey meaning by colour alone. Tags, status dots and quality strips always carry a word or
  a text alternative.
- Do not use the legacy palette (`green-*`, `gray-*`, `hint-*`) in new code.
