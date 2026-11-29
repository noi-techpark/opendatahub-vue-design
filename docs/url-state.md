<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

# URL state

How a view keeps its state in the URL so a link opens the same view. The decision and its reasons are
[ADR 0002](adr/0002-view-state-in-the-url.md); this page is the how-to and the registry of names. The library holds codecs and the binding, never a parameter
name: the names below are documentation, and each app defines them once in its own code
([ADR 0004](adr/0004-parameter-names-belong-to-the-apps.md)).

```ts
import { defineUrlSchema, int, layerIds, list, mapView, oneOf, selection, serialize, text } from 'opendatahub-vue-design/url-state'
import { mapUrlState, useUrlState } from 'opendatahub-vue-design/url-state/vue'
```

`opendatahub-vue-design/url-state` has no Vue and no maplibre-gl import (codecs, schema); the `/vue` entry holds
the composable and the map binding. Both are in `packages/ui/src/utils/url-state/`.

## Add it to a view

**0. Set up the router once.** Give `createRouter` the module's query encoding, so a link reads the same
under a router and without one, and make `scrollBehavior` leave a query-only navigation alone, or every write
scrolls to the anchor:

```ts
import { isQueryOnlyChange, urlQuery } from 'opendatahub-vue-design/url-state'

createRouter({
  history,
  ...urlQuery,                                              // parseQuery and stringifyQuery
  scrollBehavior: (to, from, saved) => saved ?? (isQueryOnlyChange(to, from) ? false : to.hash ? { el: to.hash } : { top: 0 }),
})
```

All `useUrlState` calls on one router share a writer, so a list and a map on one page do not overwrite each
other; a change by anyone else to a parameter cancels only what waits for that parameter.

**1. Define the schema next to the route** (a `*.url.ts` file in the view's folder). The path already holds
the resource and the tab; the schema holds the rest.

```ts
// datasets/search.url.ts: URL schema of the search at /
export const searchUrl = defineUrlSchema({
  q: text(),                                                    // search text, replaces while typing
  category: list(oneOf(categories), { style: 'repeat' }),      // category=a&category=b
  sort: oneOf(['relevance', 'modified', 'title'], { default: 'relevance' }),
  page: int({ min: 1, default: 1 }),                            // pushes
  layers: layerIds(),                                           // the names are the app's; the registry below lists these
  map: mapView(),
  sel: selection(),
})
```

Every field says what it is (a codec), what it does when absent (its `default`; omitted when written) and,
if the codec's own choice is wrong for it, its `history`. Codecs push by default, except `text`, `bbox` and
`mapView`, which replace.

**2. Use it in the view.**

```ts
const url = useUrlState(searchUrl, { router })   // with vue-router
// const url = useUrlState(searchUrl)            // or, in a host without a router: location and popstate
url.state.value.page                              // typed, defaults filled in, changes waiting for a write included
url.set({ q: 'park' })                            // replace after 250 ms
url.set({ q: 'park' }, { history: 'push' })       // the submit
url.set({ category: ['mobility'], page: 1 })      // one push for a filter change that restarts at page 1
const page = url.model('page')                    // a ref for v-model
```

The view renders from `url.state`, never from a copy; a change goes through `set`. Back, Forward and a pasted
link change `url.state` and the view follows. Other parameters and the `#fragment` are kept.

**3. A map.** `layerIds()`, `mapView()` and `selection()` are the codecs of a map's three fields; `mapUrlState` binds a
`MapView` to the fields of the schema that you name in `fields`, which is required (`layers`, `view`, `selection`: the
keys of the layer list, the view and the selection in your schema). The library has no default names. Keep the three
keys in one shared definition so every app of a platform writes the same URLs.

A map with `MapLayerFilters` adds a field with the `layerFilter()` codec, under a name the app chooses (the
registry lists `filter`), and binds it with `v-model`: the panel's model is the choice over every layer, so a
layer switched off keeps its part of the link.

```vue
<script setup lang="ts">
const url = useUrlState(schema, { router })
const binding = mapUrlState(url, { fields: { layers: 'layers', view: 'map', selection: 'sel' }, allLayers: () => layers.map((layer) => layer.id), fit: true })   // fit: the map frames its data
const map = ref<MapFlyTarget | null>(null)
binding.follow(map)                         // Back and pasted links move the map
</script>

<MapView ref="map" :layers="layers" :center="binding.initial.center" :zoom="binding.initial.zoom"
  :fit="!binding.initial.center" v-model:visible="binding.visible.value"
  v-model:selected="binding.selected.value" @state="binding.onState" @ready="binding.onReady" @error="binding.onError" />
```

On a URL with no view nothing is written until the person moves the map: `@ready` takes the view the map starts at as the baseline, and with `fit: true` (the map frames its data after it loads) the first view it reports is. Every later `state` event for that view (the map emits one for a selection or a layer switch too) writes nothing. `center` and `zoom` are read by the map only at start, so they come from `binding.initial`. Selection goes
through `v-model:selected`, not the `state` event: a place of a tile layer exists only once it has been
drawn, and a `state` event before that would erase the selection. The `Components/Maps/MapView URL state` story is
the working example.

`binding.follow(map)` flies the map to the view of the URL after Back, Forward or a pasted link. It follows the
URL itself (`url.committed`), not a change still waiting for its write, so a pan whose write was refused over
the budget is not flown back. The flight starts after the render, so it wins over the map's own ease to a
selection that arrives with the link. While it flies (until the map reports the target, or 1.5 s) the views the
map reports on the way are not written, so a navigation costs no write of its own; if the target is not
reached, the last view the map reported in the meantime (the person took hold of it) is written when the
window ends. When the URL loses its view on Back, or Back leaves a selection that the map did not set itself and
the link has no view, the map flies back to the baseline view; if the page was opened with a view there is
no baseline (the map's own start was never seen), so the map stays where it is and that view becomes the
baseline, and a move still running (the ease to a selection made a moment before) is written when it ends.
What the binding wrote itself is not taken for a navigation when it lands, also under a router guard that
waits and after the map reported newer views.

`mapUrlState` takes a `useUrlState` result whose state holds the three keys of `fields`. A source of your own (a test
double) is typed as `MapUrlSource<L, V, S>` with its three field keys and needs `state`, `set` and `committed`; `committed` is required since `follow` reads it.

The selection is cleared by the map itself when it cannot find the record (`error` with code `selection-not-found`, for a
link that is stale). `binding.onError` makes that one clear a `replace`, written after the debounce: the
stale selection is dropped from the entry that holds it. A push would add an entry without the selection that Back leaves
for the link with the selection, which clears itself again. This is the one write the person did not make; ADR 0002's
"not rewritten on load" holds for every other invalid value.

**4. A webcomponent** emits its state as events and writes to the URL only when the host sets a prefix, for a
host **without a router**:

```ts
const url = useUrlState(schema.withPrefix(props.urlPrefix))   // only when the host set url-prefix
```

A host with a router sets no prefix: it listens to the element's `state` events and mirrors them through its
own `useUrlState` (`mapUrlState` for a map), because a write behind the router's back leaves its route stale.

**5. Test the round trip.** Unit, over the schema (no browser):

```ts
it('reads and writes the same link', () => {
  const state = searchUrl.read('?q=park&page=2&utm_source=mail')
  expect(state).toMatchObject({ q: 'park', page: 2 })
  expect(serialize(searchUrl.write(state, '?utm_source=mail&q=park&page=2'))).toBe('utm_source=mail&q=park&page=2')
})
it('drops what is invalid and omits defaults', () => {
  expect(searchUrl.read('?page=0&sort=nonsense').page).toBe(1)
  expect(serialize(searchUrl.write(searchUrl.defaults()))).toBe('')
})
```

End to end: open `/?q=park&page=2` and see the state; change a filter and see the URL; reload and
see the same view; open the link signed out and, after signing in, land on it.

## Codecs

| Codec | Value | Written as | Default history |
|---|---|---|---|
| `text({ pattern?, maxLength?, default? })` | `string` (trimmed) | `park` | replace |
| `int({ min?, max?, default? })` | `number`; out of range is invalid, not clamped | `3` | push |
| `oneOf(values, { default? })` | one of the strings | `title` | push |
| `flag({ default? })` | `boolean`; `1` is on, `0` is off, anything else is invalid | `1` or `0` (`1` when on and the default is off) | push |
| `triState()` | `boolean \| undefined` | `true` / `false` | push |
| `list(item, { style?, max?, optional?, default? })` | `item[]` without repeats, cut at `max` (100); invalid items dropped | `a,b` or `a=1&a=2` (`style: 'repeat'`); `optional` tells absent from empty. `repeat` cannot be `optional` or default to items: it could not be emptied, so `list` throws | push |
| `bbox()` | `[west, south, east, north]` | `10.5,46.25,12,47.1` (5 decimals) | replace |
| `layerIds()` | ids of the layers switched on, a `list` of `text` without whitespace or comma; absent is all, empty none | `a,b` | replace |
| `layerFilter()` | `Record<string, string[]>`, names sorted and values without repeats; malformed or past the limits (16 names, 100 values, 4,096 characters percent-encoded) or with a control character is invalid | `active:true;origin:A22\|FAMAS` | push |
| `shape()` | `Polygon \| MultiPolygon`, within the limits of catalog ADR 0033 | `POLYGON%28%2811+46,...%29%29`, simplified if over the limits | push |
| `mapView()` | `{ center: [lng, lat], zoom }` | `14/46.498312/11.354812`: decimals resolve a pixel, plus one (`coordinateDigits`) | replace |
| `selection()` | `{ layer, id }`; a layer id holds no colon (throws in development) | `layer:id` | push |

A codec is `{ default, history, parse(values) → value | undefined, format(value) → string[] }`, so a form
the module does not have (a JSON value, say) is a local object of that shape;
`undefined` from `parse` means invalid. `format` returning no strings leaves the parameter out.

## Schema

| Member | What it does |
|---|---|
| `read(query)` | typed state from a string, `URLSearchParams` or a router's query object; missing and invalid give the default |
| `write(state, current?)` | the query with `state` in it: fields not in `state` stay as in `current`, defaults are left out, the view's own parameters are rewritten where they stand and new ones go after their predecessor in the schema; no other parameter moves |
| `diff(before, after)` | `{ changed, history }`; `history` is `push` if any changed field pushes, else `replace`, else `undefined` |
| `equal(a, b)` | no changed field; compared by what would be written, so a drift below a codec's precision is no change |
| `withPrefix(prefix)` | the same fields under `prefix` + name |
| `defaults()`, `nameOf(key)` | |

Also exported: `serialize(params)` (leaves `, / :` readable and encodes parentheses), `urlQuery` and
`isQueryOnlyChange` for the router, `toParams`, `toQueryRecord`, `urlBudget` (8,192 characters).

## Rules to remember

- Write only what changes the answer (ADR 0002 §2): no hover, no open dropdown, no disclosure, no draft, no
  secrets. A dialog that shows a record may be `panel=`; a dialog that asks never is.
- A name is chosen once and listed below; a change of name or form changes the registry and every view
  that uses it, in one change. Nothing is kept for old links.
- Over 8 KB nothing is written, unless the write does not lengthen the URL (it is how a person gets back
  under the budget): show `url.overflow` as a message with the remedy. `overflow` stays true while the URL is
  over the budget, also after a shortening write or a navigation that leaves it over, and goes false when
  the link fits.

## Registry of names

A name has one meaning everywhere. "App" lists where it is used today or is meant to be.

**Shared across the apps** (the library defines none; each app imports one definition of the map names)

| Name | Value | Meaning | Apps |
|---|---|---|---|
| `layers` | `a,b`; absent all, `layers=` none | ids of the map layers switched on | discovery, console, backoffice, map element |
| `map` | `zoom/lat/lon` | the map's view | all maps |
| `sel` | `<layer>:<id>` | the selected record of a map or list | all maps |
| `filter` | `name:v\|v;name:v` (`layerFilter()`) | the values a map's tile layers are narrowed to, in geo-api's form: alternatives within a name, every name must hold, `\\ \| ; :` escaped in a value | maps with `MapLayerFilters`: discovery, map element |
| `shape` | WKT POLYGON or MULTIPOLYGON | an area; the catalog's search parameter of the same name | discovery, map element |
| `bbox` | `w,s,e,n` | the catalog's `bbox` | discovery, map element |
| `view` | a view-specific enum | a switch inside one view that is not a route; on a distribution's API & download tab the language of the code: `curl` (default), `python`, `javascript`, `go`, `java` | any |
| `panel` | a view-specific name | an open panel that shows content; with `sel` or the path saying what | any |

**Search and lists** (discovery today; the backoffice's lists follow)

| Name | Value | Meaning |
|---|---|---|
| `q` | text | search text |
| `category`, `standard`, `nature`, `lifecycle`, `license` | repeated, catalog enumerations | facets of the catalog search; the values are the catalog's enums |
| `nature`, `standard`, `lifecycle`, `license` (dataset page) | repeated | the same facets over the table of distributions on a dataset's page: `lifecycle` is a distribution's (`supported`, `beta`, `deprecated`, `retired`) and `license` a provider's, as written, or `none` for a provider without one; same meaning as the search facet of the name, so one name |
| `provider` | repeated, a provider name | the dataset page's table: distributions with any of these providers |
| `health` | repeated: `reachable`, `unreachable`, `unknown` | the dataset page's table: the result of a distribution's latest probe |
| `media` | one media type | the dataset page's table: distributions served in it |
| `closed`, `geospatial` | `true` / `false`, absent when not chosen | the catalog's tri-state filters |
| `from`, `to` | ISO 8601 date, reduced precision allowed (`2020`) | time range, and nothing else; a return target, if one is ever needed, is `next` |
| `sort` | `relevance`, `modified`, `title`; a list may add its own values (a dataset's distributions: `title` default, `provider`, `modified`) | sort order |
| `page` | integer from 1, absent at 1 | page of results (the catalog's `pagenumber`) |
| `pagesize` | integer (the backoffice offers 20, 50 or 100; a dataset's distributions 10, 20 or 50) | only where a person can change it |

The Databrowser and Analytics keep URL conventions of their own and are not part of this registry; the platform's
names were chosen independently, and a name that coincides with one of theirs (`layers`, `page`) does so by
meaning only.

**Backoffice**

| View | Names |
|---|---|
| Flows `/catalog/pipelines/flows` | `q`, `paused`, `inactive` |
| Distributions `/catalog/pipelines/distributions` | `q`, `standard`, `nature`, `flow`, `status` (last run: a run status or `none`), `paused`, `none`, `sort` (`id` default omitted, `next`), `page`, `pagesize` |
| Bindings `/catalog/pipelines/bindings` | `q`, `flow` (repeated), `scope`, `paused` (`1` only; there is no "not paused" filter), `status` (repeated, last run), `page`, `pagesize` |
| Runs `/catalog/pipelines/runs` | `status` (comma list; default `failed` omitted, `status=` every status, no valid item reads as the default), `dismissed` (`hide` default omitted, `all`), `flow`, `distribution`, `dataset`, `trigger`, `since` (`any` default omitted, `1h`, `24h`, `7d`), `page`, `pagesize` |
| Run `/catalog/pipelines/runs/:runId` | `view`, `sel`, `panel`, `item` |
| Flow and script page | `sel`, `panel`, `against`, `page` (of the revision history) |
| Flow editor `.../flows/:flow/edit`, `.../flows/new` | `view`, `sel`, `panel`, `run`, `execution` |
| Script editor | `view` |
| Catalog datasets, distributions | `q`, `page`, `pagesize`; `dataset`, `page`, `pagesize` |
| Timeseries index `/catalog/timeseries` | `page`, `pagesize` (of the build history) |
| New binding, new distribution | prefill, read once and never written: `flow`, `scope`, `dataset`, `distribution`, `standard`, `nature`; `dataset` |

| Name | Value | Meaning |
|---|---|---|
| `dataset`, `distribution`, `flow` | an id or flow name | only what belongs to it; `flow` repeated on Bindings |
| `scope` | `rule`, `dataset`, `distribution`, `all` | what a binding applies to |
| `status` | run status | of a run, or of the last run |
| `trigger` | `schedule`, `after-run`, `manual`, `retry`, `test` | what started a run |
| `since` | `any`, `1h`, `24h`, `7d` | how far back runs were queued |
| `dismissed` | `hide`, `all` | whether dismissed runs are listed |
| `none`, `inactive` | flag | distributions no flow applies to; flows with no active revision |
| `against` | integer from 1 | the revision a diff compares with; absent, the parent |
| `item` | integer from 0 | the item of a forEach step in focus; absent, the first that failed |
| `run` | run id | the run shown over the flow editor's canvas |
| `execution` | run id | the execution selected on the flow editor's Executions tab |

`view`: run `graph` (default), `list`; flow editor `editor` (default), `executions`; script editor `source`
(default), `revisions`. `panel`: run `logs` (default), `io`, `compare` (the step panel's tab); flow and script
page `diff` (default), `source`; flow editor `node`, `trigger`, `code`, `revisions` (not on `/flows/new`). The
flow editor's settings and test forms ask for input and its changes and problems describe one person's draft,
so none of them is ever in the link. `sel` kinds: `step:<step id>`, `trigger:trigger`, `revision:<n>`.

`paused` is a flag everywhere (`1`; absent is off). Access: a view the person may not open is shown as
no-access in place, at its own URL; there is no `/no-access` route and no parameter carries a return target.

**Console and webcomponents**

| Where | Names |
|---|---|
| Console dashboard `/`, per map widget | `<widget id>.layers`, `.map`, `.sel`, `.q` (the rail's search) |
| `odh-map-view` with `url-prefix` | `<prefix>layers`, `map`, `sel`, `q` |
| search element with `url-prefix` | `<prefix>q` |

The console's other pages hold no state beyond the path; tokens and their forms are never in the URL.
