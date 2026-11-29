<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

# 0004. Parameter names belong to the apps: the library provides codecs and the binding

- Status: accepted
- Date: 2026-11-27
- Amends: [0002](0002-view-state-in-the-url.md) (its "shared map names", which the library fixed in `mapUrlFields()`)

## Context

0002 registered one set of parameter names and had the module spell the map's three, `layers`, `map` and
`sel`, in code: `mapUrlFields()` returned them and `mapUrlState` read and wrote those keys. A library that
spells a name decides what an app's URL means; an app that needs another name cannot choose it.

## Decision

- **The library holds mechanism, no names.** Codecs (`layerIds()`, `mapView()` as `zoom/lat/lon`,
  `selection()` as `layer:id`, and the others) say how a value is written; the schema and `useUrlState` take
  names from the caller; `mapUrlState(url, { fields: { layers, view, selection }, ... })` takes the keys of
  the three map fields from the caller, with no default, and its types follow them. `mapUrlFields()` is
  removed.
- **The names are the apps'.** Each app defines them once, in one shared module of its own, so apps that
  share links write the same URLs. The registry in `docs/url-state.md` stays the list of names and what they
  mean (0002 section 5); it is documentation, not code in the library.
- Everything else in 0002 holds: the values of the map names, history modes of the codecs, the prefix of a
  webcomponent, one meaning per name in the registry.

## Consequences

- A change of a name is a change in the app's one definition and the registry, not in the library.
- An app that forgets `fields` fails to compile; there is no silent fallback to a name.
