---
description: 'Choose a period from presets (day, week, month, 6 months) or a custom range in a calendar, applied with Save.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

Use it to filter data by period, for example the range a chart shows or the window of a usage report. The value is a plain `{ start, end }` pair of ISO dates (`2026-05-08`, both ends included), so it can go straight into a query string or an API call. The component converts to and from Reka UI's `@internationalized/date` values internally.

Presets are quick ranges that end on `max` (today when unset): a preset is selected while the model equals the range it would write. Any other range is "custom": the trigger then shows its dates in the selected style instead of the `customLabel`.

Picking in the calendar edits a draft. The model changes only when Save is pressed, and Cancel, Escape or a click outside restores the previous range and emits `cancel`. Save stays disabled until both ends are picked.

## Accessibility

- The calendar is Reka UI's `DateRangePicker` and `RangeCalendar`: the trigger is a button that opens a dialog, focus moves into the calendar and returns to the trigger on close, Escape closes it.
- Keyboard in the calendar: arrow keys move by day and week, Home and End to the start and end of the week, Page Up and Page Down by month, Shift with Page Up and Down by year, Enter or Space picks the focused day. Days outside `min` and `max` are skipped and announced as disabled.
- Every day button carries its full date as its name; the heading announces the visible month; the previous and next buttons are named by `previousLabel` and `nextLabel`.
- The presets are a toggle group (roving focus, arrow keys), and the whole control is a labelled group. The selected preset, the selected range and today are not shown by colour alone: selection is a fill with bold text, the range a band, today a ring.
- Cells and buttons grow to 44px on coarse pointers.

## Responsive

From `md` the calendar shows two months side by side, below it one. The controls wrap onto a second line when the container is narrow, and the calendar stays inside the viewport.
