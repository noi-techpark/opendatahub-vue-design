---
description: 'Homepage search with a title, trending topics and a search button.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- The search `<form>` has `role="search"`, so it is a landmark. The `<input type="search">` is named by a visually hidden `<label>` from `inputLabel` (overridable); `placeholder` is only a hint.
- Enter in the field or the submit button fires `submit` with the current text, which may be empty. `enterkeyhint="search"` labels the mobile keyboard action.
- The input has no outline of its own: the whole bar shows the focus ring through `focus-within`. The input is at least 44px high.
- The title is the page's `<h1>`, so use one hero per page; `\n` in it is kept. Topics are a `<ul>` named by `topicsLabel`.

## Responsive

No layout change. The heading, lead and input text step up at `md` and the vertical padding grows at `md` and `lg`; the bar stays on one row and the topic pills wrap.
