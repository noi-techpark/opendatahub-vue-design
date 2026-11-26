# URL state

How a view keeps its state in the URL so a link opens the same view. The decision and its reasons are
[ADR 0002](adr/0002-view-state-in-the-url.md); this page is the how-to and the registry of names.

```ts
import { defineUrlSchema, int, list, mapUrlFields, oneOf, serialize, text } from '@odh/design-system/url-state'
import { mapUrlState, useUrlState } from '@odh/design-system/url-state/vue'
```

`@odh/design-system/url-state` has no Vue and no maplibre-gl import (codecs, schema); the `/vue` entry holds
the composable and the map binding. Both are in `packages/ui/src/utils/url-state/`.

## Add it to a view

**0. Set up the router once.** Give `createRouter` the module's query encoding, so a link reads the same
under a router and without one, and make `scrollBehavior` leave a query-only navigation alone, or every write
scrolls to the anchor:

```ts
import { isQueryOnlyChange, urlQuery } from '@odh/design-system/url-state'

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
// datasets/search.url.ts: URL schema of /datasets
export const searchUrl = defineUrlSchema({
  q: text(),                                                    // search text, replaces while typing
  category: list(oneOf(categories), { style: 'repeat' }),      // category=a&category=b
  sort: oneOf(['relevance', 'modified', 'title'], { default: 'relevance' }),
  page: int({ min: 1, default: 1 }),                            // pushes
  ...mapUrlFields(),                                            // layers, map, sel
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

**3. A map.** `mapUrlFields()` is `layers`, `map` and `sel`; `mapUrlState` binds a `MapView` to them.

```vue
<script setup lang="ts">
const url = useUrlState(schema, { router })
const binding = mapUrlState(url, { allLayers: () => layers.map((layer) => layer.id), fit: true })   // fit: the map frames its data
const map = ref<MapFlyTarget | null>(null)
binding.follow(map)                         // Back and pasted links move the map
</script>

<MapView ref="map" :layers="layers" :center="binding.initial.center" :zoom="binding.initial.zoom"
  :fit="!binding.initial.center" v-model:visible="binding.visible.value"
  v-model:selected="binding.selected.value" @state="binding.onState" @ready="binding.onReady" />
```

On a URL with no `map` nothing is written until the person moves the map: `@ready` takes the view the map starts at as the baseline, and with `fit: true` (the map frames its data after it loads) the first view it reports is. `center` and `zoom` are read by the map only at start, so they come from `binding.initial`. Selection goes
through `v-model:selected`, not the `state` event: a place of a tile layer exists only once it has been
drawn, and a `state` event before that would erase `sel`. The `Components/Maps/MapView URL state` story is
the working example.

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

End to end: open `/datasets?q=park&page=2` and see the state; change a filter and see the URL; reload and
see the same view; open the link signed out and, after signing in, land on it.

## Codecs

| Codec | Value | Written as | Default history |
|---|---|---|---|
| `text({ pattern?, maxLength?, default? })` | `string` (trimmed) | `q=park` | replace |
| `int({ min?, max?, default? })` | `number`; out of range is invalid, not clamped | `page=3` | push |
| `oneOf(values, { default? })` | one of the strings | `sort=title` | push |
| `flag({ default? })` | `boolean`; `1` is on, `0` is off, anything else is invalid | `1` or `0` (`1` when on and the default is off) | push |
| `triState()` | `boolean \| undefined` | `true` / `false` | push |
| `list(item, { style?, max?, optional?, default? })` | `item[]` without repeats, cut at `max` (100); invalid items dropped | `a,b` or `a=1&a=2` (`style: 'repeat'`); `optional` tells absent from empty. `repeat` cannot be `optional` or default to items: it could not be emptied, so `list` throws | push |
| `bbox()` | `[west, south, east, north]` | `bbox=10.5,46.25,12,47.1` (5 decimals) | replace |
| `shape()` | `Polygon \| MultiPolygon`, within the limits of catalog ADR 0033 | `shape=POLYGON%28%2811+46,...%29%29`, simplified if over the limits | push |
| `mapView()` | `{ center: [lng, lat], zoom }` | `map=14/46.498312/11.354812`: decimals resolve a pixel, plus one (`coordinateDigits`) | replace |
| `selection()` | `{ layer, id }`; a layer id holds no colon (throws in development) | `sel=layer:id` | push |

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
- Over 8 KB nothing is written: show `url.overflow` as a message with the remedy.

## Registry of names

A name has one meaning everywhere. "App" lists where it is used today or is meant to be.

**Shared, defined by the design system**

| Name | Value | Meaning | Apps |
|---|---|---|---|
| `layers` | `a,b`; absent all, `layers=` none | ids of the map layers switched on | discovery, console, backoffice, map element |
| `map` | `zoom/lat/lon` | the map's view | all maps |
| `sel` | `<layer>:<id>` | the selected record of a map or list | all maps |
| `shape` | WKT POLYGON or MULTIPOLYGON | an area; the catalog's search parameter of the same name | discovery, map element |
| `bbox` | `w,s,e,n` | the catalog's `bbox` | discovery, map element |
| `view` | a view-specific enum | a switch inside one view that is not a route | any |
| `panel` | a view-specific name | an open panel that shows content; with `sel` or the path saying what | any |

**Search and lists** (discovery today; the backoffice's lists follow)

| Name | Value | Meaning |
|---|---|---|
| `q` | text | search text |
| `category`, `standard`, `nature`, `lifecycle`, `license` | repeated, catalog enumerations | facets of the catalog search; the values are the catalog's enums |
| `closed`, `geospatial` | `true` / `false`, absent when not chosen | the catalog's tri-state filters |
| `from`, `to` | ISO 8601 date, reduced precision allowed (`2020`) | time range, and nothing else; a return target, if one is ever needed, is `next` |
| `sort` | `relevance`, `modified`, `title`; a list may add its own values | sort order |
| `page` | integer from 1, absent at 1 | page of results (the catalog's `pagenumber`) |
| `pagesize` | integer | only where a person can change it |

The Databrowser and Analytics keep URL conventions of their own and are not part of this registry; the platform's
names were chosen independently, and a name that coincides with one of theirs (`layers`, `page`) does so by
meaning only.

**Backoffice** (existing names, to be moved onto schemas in its rollout wave)

| View | Names today | In the wave |
|---|---|---|
| Flows | `q`, `paused=1`, `inactive=1` | as they are |
| Distributions | `q`, `standard`, `nature`, `flow`, `status`, `paused=1`, `none=1`, `sort=next` | `sort` is the shared `sort`, its default (`id`) omitted |
| Bindings | `flow` (repeated), `scope`, `paused=yes\|no`, `status`, `q` | `paused` written and read as `1` only |
| Runs | `status` (comma separated), `dismissed=hide\|all`, `flow`, `distribution`, `dataset`, `trigger`, `since` | no always-written `status`: the default filter is omitted, as every default is; `dismissed` is one switch with its default omitted |

`paused` is a flag everywhere (`1`; absent is off). A flow's, run's or binding's tab, and its selected step or
panel, are path segments or `view` and `panel`, to be named when those views adopt the module. Access: a view
the person may not open is shown as no-access in place, at its own URL; no parameter carries a return target.
