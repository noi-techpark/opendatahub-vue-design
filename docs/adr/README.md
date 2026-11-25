# Architecture decision records

One file per decision: context, decision, consequences. A record is never edited
once accepted, except to change its status; a changed decision gets a new record
that supersedes the old one.

`docs/conventions.md` holds the rules every component follows; the records here
explain why the larger pieces are the way they are. Requirements specs that a
record rests on live beside the docs they belong to (for the map, `docs/map/`).

| # | Decision | Status |
|---|---|---|
| [0001](0001-map-component.md) | The map: a generic component in the design system, one map element on it, details, search and position supplied by the caller ([requirements](../map/requirements.md)) | accepted |
| [0002](0002-view-state-in-the-url.md) | View state lives in the URL: the path names the resource and the tab, the query holds the view, one module and one registry of names ([how-to](../url-state.md)) | accepted |
