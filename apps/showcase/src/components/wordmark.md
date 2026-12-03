---
description: 'Name of an application in a thin rounded box, in capitals: the badge at the left of the header and the name of a tool in a list of tools.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Usage

`AppHeader`, `AppShell`, `SiteShell` and `AccountShell` draw it from `productName`, stacking the words separated by "/". Use it directly wherever a tool is named in the same style, such as the cards of a list of tools, and pass the lines yourself. A name of one word reads best. The header passes `minLines` 2, so a one-word name is as tall as a two-line one, centred, and every app's header lines up.

## Accessibility

- Plain text in a non-interactive `<span>`; the capitals are drawn by CSS, so the text is read as written. A link around it names itself by these lines.

## Responsive

No layout change. It fits its text.
