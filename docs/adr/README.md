<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

# Architecture decision records

One file per decision: context, decision, consequences. A record is never edited
once accepted, except to change its status; a changed decision gets a new record
that supersedes the old one.

`docs/conventions.md` holds the rules every component follows; the records here
explain why the larger pieces are the way they are. Requirements specs that a
record rests on live beside the docs they belong to (for the map, `docs/map/`).

| # | Decision | Status |
|---|---|---|
| [0001](0001-map-component.md) | The map: a generic component in the design system, one map element on it, details, search and position supplied by the caller ([requirements](../map/requirements.md)) | accepted, amended by 0003 |
| [0002](0002-view-state-in-the-url.md) | View state lives in the URL: the path names the resource and the tab, the query holds the view, one module and one registry of names ([how-to](../url-state.md)) | accepted, amended by 0004 |
| [0003](0003-databrowser-consumes-the-map-core.md) | The Databrowser consumes the map core as a package; its own map webcomponent is retired, record and edit cells keep `components/map`, tokens mapped in one theme file | accepted |
| [0004](0004-parameter-names-belong-to-the-apps.md) | Parameter names belong to the apps: the library provides codecs and the binding, takes the map's field names from the caller and holds no name | accepted |
