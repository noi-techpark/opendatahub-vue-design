<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

# 0003. The Databrowser consumes the map core; its own map webcomponent is retired

- Status: accepted
- Date: 2026-11-26
- Amends: [0001](0001-map-component.md) (its scope note and its rejected option of putting the map in the Databrowser's repository)

## Context

0001 left the Databrowser out ("stays as it is for now") and rejected putting the map core in its
repository, because the Databrowser was not being replaced and would have owned a public widget. That
has changed: the Databrowser is being redesigned from a table browser into a data viewer (its home is
a map with layers, search and an entry sheet; new pages for timeseries and realtime feeds). The
shared core has what that home needs (merged clustering, grouping, live layers, the WKT area, phone
sheets, accessibility). The Databrowser's own `opendatahub-map` webcomponent (decision P2 of the
catalog's tooling-integration design) would be a second published map next to `apps/map-element`.

## Decision

- **The Databrowser consumes `opendatahub-vue-design/map` as a package** for its home map and its new
  pages. It does not fork or copy the core; what it lacks is added to the core, not beside it.
- **The `opendatahub-map` webcomponent of the Databrowser is retired** (P2 no longer stands). The
  published map webcomponent is `apps/map-element` in `~/git/opendatahub-platform` (0001, 7).
- **The record and edit cells keep their own small maps** (`components/map`): a single marker or a
  drawn geometry in a table cell or a form is not a layered map, and the core is not made to cover it.
- **The core's colour and type tokens are mapped onto the Databrowser's Tailwind 4 palette** (green
  brand, gray scale, SourceSansPro) in one theme file in the Databrowser; no component restyles the
  core.

## Consequences

- The Databrowser depends on the design system package for the map and carries the one theme file;
  its home supplies details, search, the entry sheet and the tool links through the core's slots and
  hooks (0001, 1 and 9).
- Core changes the Databrowser needs are made in the design repository and follow 0001's measured
  budgets.
- The catalog's tooling-integration design drops P2.
- `components/map` stays and is not extended into a second layered map.
- 0001's "The Databrowser's maps and its interim `opendatahub-map` elements are untouched" no longer
  holds; its status is set to "amended by 0003".

## Considered and rejected

- **Forking or copying the core into the Databrowser:** two looks and two behaviours, which 0001
  exists to prevent.
- **Keeping the Databrowser's `opendatahub-map` webcomponent:** a second published map with its own
  look, clustering and attribution.
- **One map for record and edit cells too:** a layered map in a table cell is heavy for one marker,
  and drawing a geometry in a form is a different job.
- **Restyling the core inside the Databrowser, or adopting the core's tokens there:** the first
  forks the look piecemeal, the second changes every Databrowser page for a map.
