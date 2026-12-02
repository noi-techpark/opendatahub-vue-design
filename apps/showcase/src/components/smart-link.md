---
description: 'Anchor that renders the host app''s router link for internal paths and a plain anchor for external ones.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Renders a native `<a>` (or the app's router link for internal paths), so it keeps link semantics and keyboard behaviour. It adds no name of its own: provide link text or `aria-label` through the slot or attributes, which are forwarded to the rendered element.
- Links open in the same tab. `target` is an explicit opt-in for the rare link whose purpose is a new tab; `target="_blank"` adds `rel="noopener noreferrer"` unless a `rel` is passed. Say the new tab in the link text or label, since it is not announced.

## Responsive

No layout change.
