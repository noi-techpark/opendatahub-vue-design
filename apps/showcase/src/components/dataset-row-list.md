---
description: 'Compact list of datasets with their distribution counts.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A `<ul>` named by `label`, one `<li>` per dataset with the title as an `<h3>` link (shared focus ring, underline on hover). Titles are the only interactive element.
- Everything else is text: tags, the count, formats and the "Also in" chip are written out, so nothing depends on colour. Pass translated `label`, `alsoInLabel` and the two distribution nouns.

## Responsive

No layout change. Title and update time share a line and wrap when the container is too narrow, as do the tags and counts below.
