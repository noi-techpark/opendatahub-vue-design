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
{ "dependencies": { "opendatahub-vue-design": "*" } }
```

Outside the workspace, install it from the registry once it is published:

```sh
npm install opendatahub-vue-design vue
```

`vue` (3.5 or newer) is a peer dependency; `reka-ui` and `@lucide/vue` come with the library.

### Optional entry points

Components that need a heavy library ship as separate entry points, so the main import never pulls it in.
Their dependencies are optional peers: install them only when you import the entry point.

| Import | Install |
|---|---|
| `opendatahub-vue-design/map` (`MapView`, `MapLayerRail`, …) | `maplibre-gl`, plus `terra-draw` and `terra-draw-maplibre-gl-adapter` for drawing an area |

## Tailwind

Extend your config with the preset and let Tailwind scan the library, whose class names live in
its component files.

```js
// tailwind.config.cjs
module.exports = {
  presets: [require('opendatahub-vue-design/tailwind-preset')],
  content: [
    './index.html',
    './src/**/*.{vue,ts}',
    './node_modules/opendatahub-vue-design/dist/**/*.js',
  ],
}
```

A page that draws only the charts (a widget in a shadow root, say) scans less than `dist/**/*.js`. The classes of a component
live in its own files and in the files it imports, and the folders those files sit in can change between releases. Do not
list `dist` folders by hand; take the list the library keeps for its charts, which a test checks against the imports of the
chart components:

```js
// tailwind.config.js
import preset from 'opendatahub-vue-design/tailwind-preset'
import content from 'opendatahub-vue-design/tailwind-content'

export default {
  presets: [preset],
  content: ['./src/**/*.{vue,ts}', ...content.charts], // or content.all, the same as dist/**/*.js
}
```

Against the sources, as the platform app does, point the glob at `../../packages/ui/src/**/*.{vue,ts}`
and alias `opendatahub-vue-design`, `opendatahub-vue-design/tokens.css` and `opendatahub-vue-design/fonts.css`
to `packages/ui/src` in `vite.config.ts`.

### Tailwind 4

A Tailwind 4 app has no JavaScript config: it imports the preset's CSS form, which declares the same names
and the `@source` of the library's files, after the tokens.

```css
/* style.css */
@import 'tailwindcss';
@import 'opendatahub-vue-design/tokens.css';
@import 'opendatahub-vue-design/tailwind4.css';
```

The names are declared `inline reference`: no variable is emitted and the app's own theme stays as it is.
The legacy `green` and `gray` scales and `font-sans` of the preset are left out for that reason. To map the
tokens onto the app's palette, redefine their RGB channels after the import, on `:root` for every
component or on `.map-core` for the maps alone:

```css
:root {
  --color-accent: 80 116 47;
  --color-ink-muted: 73 77 80;
}
```

Leave `--color-map-letter` as it is when you change `--color-ink`: the letters on the map's pins are drawn
in it, and the kind colours are tuned to it.

`@source './**/*.js'` is relative to the file itself, so it finds the built components only where the package
is installed. An app that aliases `opendatahub-vue-design` to the library's sources (as the workspace apps do)
scans nothing through it and adds its own `@source` for `packages/ui/src/**/*.{vue,ts}`.

Tailwind 4 changed the meaning of a few names the library uses, and they were checked: `outline-none`
(on panels focused by script, and on menu items and inner inputs whose focus shows another way) is
`outline-style: none` instead of a transparent outline, so only forced-colours mode differs; `shadow-sm`
(the hover toolbar of `WidgetFrame` only) is one step stronger.

## Tokens and font

```ts
// main.ts
import 'opendatahub-vue-design/fonts.css'
import 'opendatahub-vue-design/tokens.css'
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
import { Button, Modal } from 'opendatahub-vue-design'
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
- The Open Data Hub apps (discovery, console, databrowser) for screens built from them.
