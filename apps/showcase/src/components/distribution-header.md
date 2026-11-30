---
description: 'Header of a distribution page with a switcher for its sibling distributions and section tabs.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A `<header>` with the distribution name as the page's `<h1>`, so use it once per page. The back link to the dataset is named by `datasetTitle`; its arrow is `aria-hidden`.
- The sibling switcher is a Reka `DropdownMenu`: Enter, Space or ArrowDown open it, arrow keys and typeahead move through the items, Esc closes it and returns focus to the trigger. Each item is a real link, and the current one has `aria-current="page"` and bold text. The trigger text is `siblingsLabel` and nothing else names it, so always pass it with `siblings`.
- The back link, the switcher items and the tabs go through `SmartLink`: with a link component registered by `provideLinkComponent` an internal path navigates without a page load; an external one stays a plain anchor.
- The section tabs are a `TabNav` landmark named by `tabsLabel`; the current page has `aria-current="page"` and an underline.

## Responsive

Below `lg` the actions and their note stack under the title block; from `lg` they sit to its right, right-aligned. The title grows at `sm`. The back link, switcher and meta text wrap onto further lines, and the tab strip scrolls sideways when the tabs do not fit.
