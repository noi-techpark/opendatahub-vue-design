---
layout: home
title: Design System
hero:
  name: Design System
  text: Components for the Open Data Hub platform
  tagline: Vue 3 components, design tokens and a Tailwind preset, built from the Figma round v3 and documented with live examples.
  actions:
    - theme: brand
      text: Browse components
      link: /components/
    - theme: alt
      text: Getting started
      link: /guide/getting-started
features:
  - title: Foundations
    details: Colour tokens, type roles, radii, spacing, focus ring, touch targets, breakpoints and icons, rendered from the tokens themselves.
    link: /foundations/colors
  - title: Components
    details: One page per exported component with live examples at 375, 768 and 1280 pixels, code, accessibility notes and a generated API table.
    link: /components/
  - title: Platform
    details: The routed screens built with this library, checked at desktop, tablet and phone widths.
    link: http://localhost:6300
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## What it is

`@odh/design-system` is the component library behind the Open Data Hub platform: Vue 3 single-file
components, a set of CSS custom properties for colour (`tokens.css`), the Source Sans 3 font
(`fonts.css`) and a Tailwind 3 preset that exposes both through semantic class names such as
`text-ink-muted`, `bg-surface-sunken` or `text-title-lg`.

Components are presentational: they take props, emit intents and hold no business logic. Native
HTML comes first, and [Reka UI](https://reka-ui.com) supplies focus trapping and keyboard handling
for dialogs, drawers, tabs and menus. Icons come from [Lucide](https://lucide.dev).

Screens built with the library live in the platform app (`apps/platform`, [open it](http://localhost:6300) when it runs locally).

## Use it in an app

```sh
npm install @odh/design-system
```

In an npm workspace, add `"@odh/design-system": "*"` to the app's dependencies; the package
resolves to `packages/ui`.

Extend your Tailwind configuration with the preset and let it scan the library, which ships its
class names inside the component files:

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

Load the tokens and the font once, before your own styles, then import components by name:

```ts
// main.ts
import '@odh/design-system/fonts.css'
import '@odh/design-system/tokens.css'
import './style.css' // @tailwind base; @tailwind components; @tailwind utilities;
```

```vue
<script setup lang="ts">
import { Button } from '@odh/design-system'
</script>

<template>
  <Button variant="primary">Register</Button>
</template>
```

::: tip Federated apps
Components rely on nothing global except Tailwind Preflight. In a federated setup the shell owns
Preflight, the tokens and the font: remotes ship only their component classes and must not include
`@tailwind base` themselves.
:::

To work against the library sources without building it, alias `@odh/design-system`,
`@odh/design-system/tokens.css` and `@odh/design-system/fonts.css` to `packages/ui/src`, as the
platform app and this site do, and add `../../packages/ui/src/**/*.{vue,ts}` to the Tailwind
`content`.
