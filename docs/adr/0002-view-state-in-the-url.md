<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

# 0002. View state lives in the URL: path, query and fragment, one module, one registry

- Status: accepted, amended by 0004
- Date: 2026-11-25
- Builds on: [0001](0001-map-component.md) (the map never reads or writes the URL, MAP-706)
- Implementation: `opendatahub-vue-design/url-state` and `opendatahub-vue-design/url-state/vue`; how-to and the registry of parameter names in [`docs/url-state.md`](../url-state.md)

## Context

A link is the cheapest way to share a view: a person sends it, the receiver lands on the same resource, the
same tab, the same page of results, the same map. The platform's frontends do this unevenly:

- **Discovery** has tabs as paths (`/datasets/:id/map`) and holds the search in the query through one
  parse and one write function (`q`, repeated facets, `closed`, `geospatial`, `from`, `to`, `shape`, `sort`,
  `page`), but **replaces** the entry for every change, so Back never undoes a filter or a page, and writes
  `shape` as a JSON object that the catalog's own `shape` parameter (WKT, catalog ADR 0033) cannot take.
- **Backoffice** already keeps its list filters in the query (flows: `q`, `paused=1`, `inactive=1`;
  distributions: `q`, `standard`, `nature`, `flow`, `status`, `paused`, `none`, `sort`; bindings: `flow`,
  `scope`, `paused=yes|no`, `status`, `q`; runs: `status`, `dismissed`, `flow`, `distribution`, `dataset`,
  `trigger`, `since`), each view with its own parsing. `paused` means a flag in one view and `yes|no` in
  another, a list's parameters are not named in one place, and an access guard redirects to `/no-access`
  with the target in `from`.
- **Console** and the **map webcomponents** have no rule. The design system's `MapView` is explicit: it
  never reads or writes the URL and emits `state` events (MAP-706, TS-19).

The owner's requirement: any view can be shared, the receiver lands on exactly the same view (with their own
permissions re-checked), and the mechanism is standard, modular, formalised and reusable, and complied with by
the backoffice too.

**Out of scope:** the Databrowser and Analytics. They keep their own URL conventions (the Databrowser passes a
dataset's API query through, Analytics writes `layers` and its own filters) and never move to this design; this
record and the module are for the platform: discovery, the console, the backoffice and the map element. The
platform's names were chosen independently of theirs, and where one coincides (`layers`, `page`) it is by
meaning, not by contract.

## Decision

### 1. Path, query, fragment

- **The path names the resource and the part of it being looked at**: `/datasets/:id`,
  `/datasets/:id/map`, `/distributions/:id/schema`, `/catalog/pipelines/runs/:runId`. A tab that is a view
  of a resource is a path segment: deep, bookmarkable, and one route to document and guard. Editing a
  resource is a path too (`.../edit`), never a query flag.
- **The query holds the view state**: filters, search text, sort, page, the layers of a map, the map's view,
  the selected record, the open panel where it is addressable (section 2).
- **The fragment is for in-page anchors only** (`#section`), which the browser scrolls to. It never carries
  state: the server never sees it, routers drop it on navigation unless told otherwise, and other tools
  already use it. `useUrlState` keeps the fragment untouched on every write.
- A **switch inside one view** that is not worth a route (chart or table of one dataset) is `view=<name>`
  in the query. When the switch changes what the page is about, it is a path.

### 2. What belongs in the URL and what stays local

**Rule.** State belongs in the URL when a receiver who opened the link would otherwise be looking at a
different answer to "what am I looking at": which resource, which tab, which slice of the data (search,
filters, sort, page, area), how the map frames it, which record is in focus, which addressable panel is
open. State stays local when it describes how one person is operating a control right now, or is a personal
preference: hover, focus, an open dropdown or tooltip, scroll offset, a disclosure, a draft, column widths,
theme and language.

| State | Decision | Reason |
|---|---|---|
| Tab | path segment; `view=` when it is a switch within one view | the receiver must land on it; Back must leave it |
| Page | `page` (from 1, omitted at 1); `pagesize` only where a person can change it | a link to "page 3" is a link to other data |
| Search text | `q`, written when the results change | the same words give the receiver the same results |
| Filters, sort, area, time range | their registered names (`docs/url-state.md`) | they define the data slice |
| Map layers | `layers=a,b` (absent: all on; empty: none) | what is switched on decides what is seen |
| Map view | `map=zoom/lat/lon` | framing is the point of sharing a map |
| Selected record | `sel=<layer>:<id>`; a path segment when the record has a page of its own | the record in focus is the subject of the link |
| Expanded lists, "show all", opened accordions | **local** | they are a reading aid, not a different answer: the receiver lands on the same data and opens what they want. A control that changes how much data is fetched is paging (`page`, `pagesize`), not a disclosure. Keeping disclosures out also keeps every click from becoming a history entry and the URL from growing. |
| Cluster "Show N places" list, hover chip | **local** | ephemeral; the cluster is reached again by the map view |
| Open dialog or drawer that **shows** something (a record's details, a distribution preview, a run's log) | **in the URL** as `panel=<name>`, with `sel` or the path saying what; pushed, so Back closes it | the receiver should land on the content; closing it is a navigation |
| Dialog that **asks** (confirm, create, token reveal, sign-in prompt) | **never** | the receiver must not land in a half-made action, and it may hold secrets |
| Editor drafts and form input not yet submitted | **never** | too large and too private for a link, stale the moment they are read; a draft has its own autosave, a link names the resource and the `.../edit` path |
| Scroll position | local; the router's `scrollBehavior` restores it on Back | |
| Language, theme | local preferences, not view state; the receiver's own setting wins | a link from an English speaker must not switch an Italian reader |
| Credentials, tokens, one-time codes | never (section 6) | |

A control that is **debatable** is local until someone shows the receiver needs it. Adding a parameter is
cheap; taking one away, or renaming it, changes the registry and every view that uses it (section 5).

### 3. Push versus replace

- **A deliberate step pushes a history entry**: a tab, a page, a committed search (Enter, a submit
  button, a chosen suggestion), a facet or filter change, a sort, a selection, opening a panel, a drawn
  area. Back undoes it.
- **A continuous change replaces the entry** and is **debounced** (250 ms by default): map pan and zoom, a
  layer switch in a burst, text being typed in a search-as-you-type field. Back must not walk through two
  hundred pan steps.
- A pending replace is written **before** a push, so the older entry keeps the position the person left
  it in. A replace waiting for its debounce is dropped, never written into another route, when the person
  has already navigated away.
- Before any push, **every instance's** waiting replace is written through the shared writer of the router
  (or of the page), in order: a list's page push never leaves the map's pan out of the older entry.
- Each field's schema entry declares its mode; a call may override it (typing replaces, the submit pushes).
- A change shows in the view's state at once, before the URL has it. A write someone else makes to a
  parameter cancels the changes still waiting for that parameter, and for no other. All writes through one
  router go one after the other, each built from the route its predecessor left, so two views of one page
  (a list and a map) never overwrite each other.

### 4. Defaults, invalid values, unknown parameters

- **Defaults are omitted.** The URL of a view in its default state has no query, so links stay short and a
  changed default does not break old links; a value equal to the default is never written. A field whose
  default is "not set" (the absent `layers`, meaning all layers) is distinguished from an empty value
  (`layers=`, none). A repeated list (`category=a&category=b`) cannot write an empty list, so it has no
  "not set" and no default with items.
- **Invalid values are dropped silently**, parameter by parameter, and the view falls back to the field's
  default. A bad `page=abc` does not blank the page or show an error. Out-of-range values are invalid, not
  clamped (`page=0`, zoom 25), so a link never shows something other than what it says. The URL is not
  rewritten on load; the next write that changes the view rewrites its parameters. The one exception is a
  `sel` the map cannot find: the map's own clear of it is written as a `replace`, so the stale value leaves
  the entry that holds it and Back is not sent to a link that would clear it again.
- **Unknown parameters are kept untouched**, where they stand: links from other tools (`utm_*`, a host
  page's parameters, Storybook's `id`) survive every write.
- Writing is **deterministic and moves nothing it does not own**: the view's own parameters are rewritten in
  place, new ones go after their predecessor in the schema, every other parameter stays where it was. Two
  views, or a view and a host, never reorder each other's parameters. A router writes the query with the same
  encoding as the page's own URL (`urlQuery` for `createRouter`), and a query-only navigation must not scroll
  (`isQueryOnlyChange` for `scrollBehavior`).

### 5. Names

- **Stable, documented, short, lower case**, kebab-case when a name needs two words. A name has one
  meaning in every view of every app; the registry (`docs/url-state.md`) lists it, with its value form. A
  change of name or value form is a change of the registry and of every view that uses it, made together.
- **Reuse before inventing.** The catalog's names keep their meaning: `q`, `sort`, `page`, `from`, `to`,
  `closed`, `geospatial`, the facets by their catalog name, `shape` and `bbox`.
- **Values.** A list is comma separated in one parameter (`layers=a,b`); a comma inside an item is escaped
  `%2C` and a percent sign `%25` in the value, so the link carries them as `%252C` and `%2525`. A facet that
  repeats the parameter (`category=a&category=b`) may use that form (`style: 'repeat'`). A list holds at most
  100 items unless its field says less. A switch is `1` when on and absent when off; a tri-state is `true`
  or `false`. Times are ISO 8601 (a reduced precision such as `2020` is valid).
- **The shared map names**:
  - `layers=a,b`: ids of the layers switched on. Absent: all layers; `layers=`: none. Ids the map does not
    know are ignored.
  - `map=zoom/lat/lon`: the order and the idea of OpenStreetMap's `#map=`. Zoom has at most two decimals.
    Latitude and longitude have the digits that resolve a pixel of a 512 px tile map (360 / (512 * 2^zoom)
    degrees) plus one, `ceil(log10(2^zoom * 512 / 360)) + 1`: 2 at zoom 0, 4 at zoom 9, 6 at zoom 14, 7 at
    zoom 17. The view that was written reopens within a tenth of a pixel. Zoom is 0 to 24, latitude within
    90, longitude within 180. A map on a bare URL writes nothing until a person moves it: the view it
    starts at (`ready`) is the baseline, and for a map that frames itself (`fit`) the first view it reports.
  - `sel=<layer>:<id>`: the layer ends at the first colon, the id may contain more. A **layer id holds no
    colon**; a selection with one throws in development and is not written in production. It is the map's
    own `selected` value (`<layerId>:<recordId>`).
  - **`shape=` as WKT, not a new `area=`**, for an area drawn or typed on a map. The catalog's search
    parameter is `shape` and takes a WKT POLYGON or MULTIPOLYGON (catalog ADR 0033), discovery already
    calls the URL parameter `shape`, and the design system's shape module implements exactly those limits.
    One name for one idea across the API, the link and the code means a shared link's value can be sent to
    the API as it is. Discovery writes and reads WKT only; the JSON object it writes today goes away with
    its move to the module. A rectangle is `bbox=w,s,e,n`, the catalog's `bbox`.
- Webcomponents write their names under a host-chosen prefix (section 8).

### 6. Pages are the same for everyone, access is checked again

- A link carries **no secrets, tokens, one-time codes or personal data**. URLs travel through address
  bars, history, server logs, proxies and the `Referer` header. OIDC callback parameters are consumed and
  removed with `history.replaceState` before anything renders.
- A URL **names** a view; it does not **grant** it. The receiving app opens the same URL with the
  receiver's own session and the APIs enforce access as for any request. A selection the receiver may not
  see is shown as no-access or not found as the API answers, never as an empty map that hides why.
- **Sign-in and no-access keep the URL.** A guard that needs a session stores the full target (path, query
  and fragment) before it sends the person to sign in and, after sign-in, replaces the entry with it, so
  the person lands on the view. **A no-access screen is rendered in place, at the same URL**: the guard
  does not redirect to a no-access route and carries no `from` parameter, so Back, reload and a later
  grant all stay on the link. The backoffice, which redirects to `/no-access?from=` today, moves its guard
  to this in its rollout wave.
- **Any return target is resolved against the app's own origin and must be same-origin** (the platform's
  `safePath` in `@opendatahub/auth`: another origin gives `/`, a leading `//` gives `/`); a target is never
  taken from the URL unchecked. A parameter that carries one is named `next`, and none is registered yet.
- `sessionStorage` may restore the last view of an app **only** when the app is opened without any
  parameters, as a convenience; it is never read when the URL has state and never a substitute for it.

### 7. Size

- **A URL written by a view stays within 8,192 characters** (`urlBudget`), the request-line limit that
  common servers and proxies start refusing at; browsers accept much more, intermediaries do not.
- The `shape` limit of catalog ADR 0033 (5,000 characters of WKT, 250 vertices) leaves room for the
  rest: written without the spaces that only make WKT readable, a shape takes at most about 5 KB.
  `serialize()` keeps `, / :` unescaped, which RFC 3986 allows in a query, and encodes parentheses, so an
  auto-linker in running text cannot cut a link at its last `)`.
- **Above the budget the write is refused**, unless it does not make the URL longer than it is (removing a
  filter must work, or the remedy below could not be followed): the current URL stays, the module reports `overflow`
  (and calls `onOverflow`), and the view tells the person in words ("This view is too detailed to share as
  a link") with the remedy it has. A shape is simplified first, as the shape module does (rounded to five
  decimals, then Douglas-Peucker); a shape that cannot be made to fit is not written and the editor has
  already refused it. A URL is never truncated and never moved into storage without telling.

### 8. Webcomponents

- A webcomponent **shares the host page's URL and never writes to it by default**. Pages that embed a
  widget own their URL, and two widgets on one page must not fight over `layers`.
- **It always emits its state as events** (`state`, `change`, as the map does), so a host can mirror it
  into the URL itself.
- **Opt-in, for a host without a router**: the host sets an attribute (for example `url-prefix="m1."`) and
  the element then reads and writes its own parameters under that prefix with
  `useUrlState(schema.withPrefix(prefix))`, without a router (`history` and `popstate`), leaving every other
  parameter and the history state alone. Two elements with different prefixes on one page see each other's
  writes through a `window` event.
- **A host with a router does not use the prefix.** A write behind the router's back would leave its current
  route stale; such a host listens to the element's `state` events and mirrors them through its own
  `useUrlState`, with its own names (`mapUrlState` does it for the map).
- The prefix is chosen by the host, never by the element; an element with no prefix attribute does not
  touch `location`.

### 9. Scope

This applies to **discovery, the console, the backoffice** and to the **map webcomponent**. The backoffice is
included without exception: its list filters, run and binding views, record tabs and any panel follow
sections 1 to 8 and sit in the registry. The Databrowser and Analytics are outside it (Context).
`MapView` itself stays URL-free (MAP-706); `mapUrlState()` binds it.

### 10. Compliance

- **Every view documents its URL schema next to its route**: a `defineUrlSchema({...})` constant in the
  view's folder (`*.url.ts`), with a comment above each field that is not obvious, and an entry for every
  new name in `docs/url-state.md`. Reading the route file must show the parameters.
- **Every view has a round-trip test** at two levels: a unit test over the schema (`read` and `write` of
  representative URLs, an invalid value, an unknown parameter kept, defaults omitted), and an end-to-end
  test that opens a URL and sees the state, then changes the state and sees the URL, and reloads to land on
  the same view.
- A review of a view that holds filterable, pageable, selectable or tabbed state without this fails.

## Considered and rejected

- **State in `sessionStorage` or `localStorage`.** Not shareable (the receiver has none), invisible to
  Back, and different per tab. Allowed only as the bare-URL convenience of section 6.
- **A single opaque encoded parameter** (`?s=eyJ...`, base64 JSON or compressed). Short for large states,
  but unreadable, not editable by hand, not diffable in logs, not mergeable with other tools' parameters,
  and a schema change breaks every old link at once. Per-field parameters degrade one field at a time.
- **Server-side short links** (a state stored behind an id). It needs a store, an expiry policy, an access
  rule per link and a write path from every app. It might come later as an **addition** for states above
  the budget, resolving to the same registered parameters, never as the replacement of readable URLs.
- **`#fragment` state** (as `#map=` of OpenStreetMap). It is not sent to the server, routers handle it
  inconsistently and it collides with in-page anchors; query parameters work with the router, with SSR
  and with the apps' existing links. `map=` keeps OpenStreetMap's value form in the query.
- **A new name `area=` beside `shape=`.** Two names for one concept, and the API's value could not be
  reused. Rejected in section 5.

## Consequences

- **Design repository:** `packages/ui` gains the Vue-free `opendatahub-vue-design/url-state` (codecs for text,
  integer, enum, flag, tri-state, list, bbox, shape, map view and selection; `defineUrlSchema` with
  `read`, `write`, `diff`, `withPrefix`) and `opendatahub-vue-design/url-state/vue` (`useUrlState`, the
  `mapUrlState` binding of `MapView`). A story shows a map mirrored to its URL. `docs/url-state.md` holds
  the how-to and the registry.
- **Platform repository (later wave):** discovery moves its search state onto the module (pages, facets and
  sort push; `shape` is WKT only), the console and the backoffice get schemas next to their routes, the
  backoffice unifies `paused` as `1` (the only form written and read) and moves its access guard to
  no-access in place, and the map element adopts the prefix option for hosts without a router. Routers
  get `urlQuery` and an `isQueryOnlyChange` `scrollBehavior`.
- Back and Forward become useful in discovery (they undo a page, a facet and a selection), at the cost of
  more history entries; a debounce keeps continuous changes out of it.
- A new parameter is a small change to a schema and a registry line.
