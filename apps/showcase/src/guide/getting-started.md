---
title: Getting started
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

# Getting started

## Install

In an npm workspace add the package to the app's dependencies; it resolves to `packages/ui`:

```json
{ "dependencies": { "@odh/design-system": "*" } }
```

Outside the workspace, install it from the registry once it is published:

```sh
npm install @odh/design-system vue
```

`vue` (3.5 or newer) is a peer dependency; `reka-ui` and `@lucide/vue` come with the library.

### Optional entry points

Components that need a heavy library ship as separate entry points, so the main import never pulls it in.
Their dependencies are optional peers: install them only when you import the entry point.

| Import | Install |
|---|---|
| `@odh/design-system/charts` (`TimeSeriesChart`) | `chart.js`, plus `chartjs-plugin-zoom` for zoomable charts |

## Tailwind

Extend your config with the preset and let Tailwind scan the library, whose class names live in
its component files.

```js
// tailwind.config.cjs
module.exports = {
  presets: [require('@odh/design-system/tailwind-preset')],
  content: [
    './index.html',
    './src/**/*.{vue,ts}',
    './node_modules/@odh/design-system/dist/**/*.js',
  ],
}
```

Against the sources, as the platform app does, point the glob at `../../packages/ui/src/**/*.{vue,ts}`
and alias `@odh/design-system`, `@odh/design-system/tokens.css` and `@odh/design-system/fonts.css`
to `packages/ui/src` in `vite.config.ts`.

## Tokens and font

```ts
// main.ts
import '@odh/design-system/fonts.css'
import '@odh/design-system/tokens.css'
import './style.css'
```

```css
/* style.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

body { @apply bg-surface font-sans text-ink antialiased; }
```

`fonts.css` declares Source Sans 3 and loads the WOFF2 files next to it; `tokens.css` defines the
`--color-*` variables the preset points at.

## Use a component

```vue
<script setup lang="ts">
import { Button, Modal } from '@odh/design-system'
</script>
```

Components are presentational: they take props, emit intents and keep no business state. Every
user-facing string that is not content (labels such as "Close" or "Show password") is a prop with
an English default, so the app translates it.

## Federated apps

Components rely on nothing global except Tailwind Preflight. In a federated setup the shell owns
Preflight, the tokens and the font: a remote ships its own component classes only and must not
include `@tailwind base`. Routing is the host's too; components that render links accept a
`linkAs` component or use `SmartLink`, which asks the host for its router link.

## Where to go next

- [Foundations](/foundations/colors) for the tokens in detail.
- [Components](/components/) for every component with live examples.
- The platform app (`apps/platform`) for screens built from them.
