---
description: 'Jump links to the sections of a long page, with the one being read marked.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A `<nav>` named by `label`, a list of links. The link of the section being read carries `aria-current="location"`, which also bolds it.
- Links go through `SmartLink`: `#section` anchors stay plain anchors, internal paths use the router component of the app.
- Each link's hit area grows to 44px on coarse pointers and shows the focus ring.

## Responsive

No layout change. Place it in a sticky side column on wide screens and above the content on narrow ones.
