---
description: 'Try the API or copy the embed snippet, with a locked state for datasets on request.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- The API/Embed switch is a `SegmentedControl` (Reka single-select toggle group: arrow keys move between segments, Space or Enter selects) and both segments are disabled while `disabled` is set. Its name, the segment names and the code panel names ("Playground mode", "Embed code", "Response and code") are fixed English strings, not props.
- The request panel is a `<form>`: Enter in a parameter input or the button fires `send`. Parameters sit in a `<fieldset>` with `parametersLabel` as legend; each input is named by its parameter name (the visible name beside it is `aria-hidden` to avoid reading it twice). The endpoint is a native `<select>` named by `endpointLabel`.
- The response and code views are `CodePanel` tabs (Reka tabs: arrow keys between tabs); each code block is a keyboard-scrollable `role="region"`. `status` and a new response are not in a live region, so completion of a request is not announced.
- The locked state replaces the form with the `lockedMessage` text; its lock icon is `aria-hidden`.

## Responsive

Below `lg` the request form sits above the response in one column; from `lg` they sit side by side, the form up to 420px wide with a divider and the response taking the rest. Padding steps up at `sm`, and the title and mode switch wrap onto two lines when they do not fit. Long code scrolls sideways inside its panel.
