---
description: 'A field that opens a calendar to pick a range of days, with optional times, presets and a longest span.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

Use it to choose the period a view shows, for example the range of a chart or the window of a report. The field shows the applied range compactly ("10 Dec 2026, 14:00 – 12 Dec 2026, 14:00") and opens a calendar anchored to it; on phones the calendar is a bottom sheet.

## Value and time zone

`v-model` is `{ from: Date, to: Date }` in the browser's local time: the calendar shows local days, the times are local, and the values are `Date`s built from those local parts. Without `withTime`, `from` is the start of the first day and `to` is 23:59:59.999 of the last. A page that keeps the range in its URL writes the instants (`toISOString()`), so a shared link means the same period in any time zone.

`v-model:preset` holds the `id` of the applied preset, so a page can keep a rolling range ("the last 24 hours") as the preset rather than its instants. It becomes `undefined` when a range is picked in the calendar. `apply` carries both after every change.

## Picking

- Pick the first day, then the last; until the second pick the band previews the range up to the day under the pointer or the keyboard focus. Picking a day before the first one swaps them.
- Without times the second pick applies the range and closes the picker. With `withTime`, a start and an end time are typed as `HH:mm` (each part steps with the up and down arrows) and Apply applies them; Apply stays disabled while the end is not after the start or the range is longer than `maxSpanDays`, and the reason is shown under the calendar.
- A preset chip applies the range its `range(now)` produces and closes the picker, with or without times.
- Cancel, Esc, a click outside, a second click on the field and the sheet's close button all close the picker without changing the value and emit `cancel`.

## Limits

`min` and `max` bound the days, `isDateDisabled` takes out single days, and `maxSpanDays` the length: once the first day is picked, the days that would make the range longer are greyed out on both sides of it. Days count whole without times (5 means five calendar days); with times the last day may be the first day plus the span, and the times decide (5 means at most 120 hours). Use `hint` to say why days are greyed out.

## Accessibility

It follows the WAI-ARIA date picker dialog pattern, on Reka UI's `RangeCalendar` and `Popover`:

- The field is a button with `aria-haspopup="dialog"` and `aria-expanded`; its name is `label` followed by the value. The calendar is a non-modal dialog named by `dialogLabel` (a modal sheet with a close button on phones).
- On opening, focus moves to the first day of the range, else today, else the first day that can be picked; on closing it returns to the field.
- In the grid, the arrow keys move by day and week, Home and End to the edges of the week, Page Up and Page Down by month (with Shift by year), Enter or Space picks. Disabled days are skipped. Every day is a button named by its full date in the locale; the grid carries the visible months as its name, announced when they change.
- The presets are a named group of toggle chips (`aria-pressed`). The time parts are spinbuttons named by `hourLabel` and `minuteLabel` in a group named by the start or end label. The reason Apply is disabled is a status message.
- The range ends are filled with bold text, the days between them a band, the preview a lighter band, today a ring, disabled days greyed: none of them by colour alone. Cells and buttons grow to 44px on coarse pointers.

## Locales

`locale` names the months and the weekdays (`Intl`) and formats the field; the week starts on the locale's first day (Monday for `it` and `de`, Sunday for `en-US`) unless `weekStartsOn` is set. Every visible or announced string is a prop with an English default.

## Responsive

From `md` the calendar shows two months side by side, below it one; the presets sit beside the calendar from `sm` and above it below. Below `sm` the picker is a bottom sheet with Apply and Cancel pinned at its foot.
