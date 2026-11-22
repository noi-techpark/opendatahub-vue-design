---
title: Icons
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

# Icons

Icons come from [Lucide](https://lucide.dev) through `@lucide/vue`, a dependency of the library
(the Figma file uses Feather, which Lucide continues). Import the icons you need by name so unused
ones are dropped from the bundle:

```vue
<script setup lang="ts">
import { Plus } from '@lucide/vue'
</script>

<template>
  <Button variant="accent-outline" size="sm">
    <template #leading><Plus class="size-3.5" aria-hidden="true" /></template>
    Add
  </Button>
</template>
```

- Size them with `size-*` utilities; the usual sizes are `size-3.5`, `size-4` and `size-5`.
- Icons take the surrounding text colour (`currentColor`), so colour the parent.
- Decorative icons get `aria-hidden="true"`. An icon that is the only content of a control needs an
  accessible name on the control, for example `IconButton`'s required `label`.

## Icons used by the library

<IconGallery />
