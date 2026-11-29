---
description: 'Narrows the points of tile layers by the attributes their server declares, before it clusters them.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Usage

Use it over a map of geo-api tile layers to let a reader narrow the points, such as the stations in service of one origin. It reads the attributes each layer declares from the filters URL next to its tiles (`…/{z}/{x}/{y}.pbf?…` becomes `…/filters`, keeping the `keys` of a merged layer) and offers them: a yes/no attribute as segments (All, Yes, No), any other as a list of its values with their counts, the most frequent first, searchable from eight values. Layers that declare nothing show nothing, and the panel is left out when no layer on declares anything.

The filter runs on the server, before it clusters, so the counts in the clusters count only what passes. The component knows no dataset: it emits two things and the page wires them.

- `v-model` is the choice over every layer, `{ origin: ['A22'], active: ['true'] }`. It is what the URL holds: add a field with the `layerFilter()` codec from `opendatahub-vue-design/url-state` to the view's schema, under the name the app defines (the registry in `docs/url-state.md` lists `filter`); the library names no parameter.
- `apply` hands the filter each layer takes, by layer id: the chosen values of the names that layer declares (of a yes/no name only `true` and `false`), since the server refuses anything else. Set it as the layer's tiles `filter`; `MapView` changes the URL of the source it has, and a filter seen before comes from the cache. Its second argument lists the layers that are **pending**: something is chosen and their filters are not read yet. Hold those back until they leave the list; drawing them unfiltered shows points the reader filtered out, and sending the URL's filter as it is can name what the layer does not declare, which the server answers with 400. With nothing chosen nothing is pending, so the map draws at once. A layer whose filters could not be read gets `{}`: the panel says it is shown unfiltered and offers to try again.

```vue
<script setup lang="ts">
const filter = url.model('filter')            // the app's field with layerFilter() in the view's schema
const applied = ref<Record<string, LayerFilter>>({})
const pending = ref<string[]>([])
const filtered = computed(() => layers
  .filter((layer) => !pending.value.includes(layer.id))
  .map((layer) => layer.source?.type === 'tiles' ? { ...layer, source: { ...layer.source, filter: applied.value[layer.id] } } : layer))
const onApply = (filters: Record<string, LayerFilter>, waiting: string[]) => { applied.value = filters; pending.value = waiting }
</script>

<MapView :layers="filtered" v-model:visible="visible">
  <template #toolbar>
    <MapLayerFilters :layers="layers" :visible="visible" v-model="filter" @apply="onApply" />
  </template>
</MapView>
```

Place it where the map has room, its `toolbar` slot at the top left, say; the story `On a map` is the working example, with the filter in the URL. Attribute names come from the server; pass `names` to show other ones, `labels` to translate the rest and `locale` for the counts. The filters are read with the page's `fetch`.

## Accessibility

- The panel is a region named by its title; its button says whether it is open (`aria-expanded`) and how many filters are set.
- Each attribute is a group named by its name. The segments are a toggle group, the values checkboxes with their count in the label.
- A value chosen through a link that the server no longer lists stays on top of the list, checked, so it can be cleared.
- Past what a tile URL takes (100 values of a name, 16 names, 4,096 characters percent-encoded) the values not chosen are disabled, and a status line says why.
- The status line (loading, failed with "Try again", full) sits outside the part that collapses, so a closed panel still shows and announces it; the button carries the number of filters set and an error badge.
- "No value matches." is announced politely.

## Merged layers

A dataset's merged layer filters every distribution that declares the name and leaves the others as they are. Only the distributions that are on (`visible`) count: the panel reads the merged filters of those keys, and leaves the layer out when none is on. When not all of them declare a name, the panel says which do ("Only Parking Bolzano"), read from the filters of each key; it asks for those only when the merged layer has filters at all and has at most 12 keys on, and a key that is not there (404) declares nothing. A key that fails leaves the note out, not the panel in error. The same note marks an attribute that only some of several layers have.
