---
description: 'A field that opens a calendar to pick one day, with an optional time.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

The single-day sibling of `DateRangePicker`: the same field, popover or phone sheet, calendar, keyboard and locales. Use it for a day a view is about, such as the service day of a timetable.

## Value and time zone

`v-model` is a `Date` in the browser's local time: the start of the picked day, or the picked day at the typed time with `withTime`. A page that works with a day in another time zone (an agency's service day) converts the local day's year, month and day itself.

## Picking

Without a time, picking a day applies it and closes the picker, also when it is the day already picked. With `withTime`, the time is typed as `HH:mm` and Apply applies both. Cancel, Esc, a click outside and the sheet's close button close it without a change and emit `cancel`.

## Accessibility

As `DateRangePicker`: the field is a button that opens a dialog named by `dialogLabel`, focus moves to the picked day (else today) and returns to the field on closing, the arrow keys, Home, End, Page Up and Page Down move in the grid and Enter picks. The picked day is filled with bold text and today has a ring.
