---
description: 'A time of day typed as HH:mm on a 24-hour clock, each part stepped with the arrow keys.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

The time part of `DatePicker` and `DateRangePicker`, usable alone. The value is the string `HH:mm`, with no date and no time zone, empty until both parts are set.

## Accessibility

It is Reka UI's `TimeField`: a group named by `label` holding an hour and a minute spinbutton, named by `hourLabel` and `minuteLabel` and announced with their values. Type the digits (the focus moves to the minute after two hour digits), or step a part with the up and down arrows; left and right move between the parts. `invalid` sets `aria-invalid` on both parts and draws the error border. The clock is always 24-hour, so the field reads the same in every locale.
