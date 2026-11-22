---
description: 'Search, field, operator and value controls that build a query, with run, export and save.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A `<form role="search">`: Enter in any field, or the Run button (the only `type="submit"`), emits `run`; the other buttons are `type="button"`.
- The search box and the value input have no visible label, so they are named by `searchLabel` ("Search") and `valueLabel` ("Value"); the dropdowns by `fieldLabel` ("Field") and `operatorLabel` ("Operator"). Pass translations. `whereLabel` is plain visible text, not a label.
- The dropdowns are native `<select>` elements and the buttons are native buttons, so keyboard behaviour is the browser's. The export and save icons are `aria-hidden`.

## Responsive

The form is a wrapping flex row with no breakpoint classes, so it reflows by available width. The search box (basis 260px, minimum 220px) grows to fill its row; the condition group (where, field, operator, value, add) and the action group (run, export, save) are separate wrapping groups. On a wide container they share one row; on a phone they drop onto their own rows, and within a group the controls wrap one by one.
