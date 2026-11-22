---
description: 'Log of changes to a dataset with the latest one highlighted.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- The log is an `<ol>`; the latest change is a separate block above it. `caption`, when set, is a screen-reader-only paragraph describing the log.
- The change kind is written as a word next to its icon (`aria-hidden`), and the author is text beside the avatar; `verified` is drawn as an outlined uppercase `verifiedLabel` badge, on the latest entry and on any log row that sets it; the text carries the meaning, the accent colour only supports it.
- Below `md` the time moves up next to the kind, but the DOM order stays kind, message, author, time, so assistive technology reads the same order at every width.

## Responsive

Below `md` each entry is a two-column row: kind and time on the first line, then the message and the author on lines of their own. From `md` it is a single four-column row (kind 132px, message, author 200px, time 110px). The latest block wraps its items and pushes the time to the right.
