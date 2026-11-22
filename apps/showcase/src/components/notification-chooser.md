---
description: 'Choose which dataset changes notify the user and where to send them.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- The notification types are native checkboxes (`Checkbox`) in a list, each with its `description` linked through `aria-describedby`. A disabled choice is shown unticked and its `disabledReason` replaces the description in text (and as a tooltip), so the reason is not hover-only.
- Delivery channels are toggle chips with `aria-pressed`, in a `<fieldset>` whose `sr-only` `<legend>` is `deliveryLabel` (a visible copy is `aria-hidden`).
- The title is an `<h2>`. `detail-<id>` slots are omitted for a disabled choice. The component is not a dialog: it takes the focus handling of whatever contains it, such as the `BookmarkActions` popover.

## Responsive

No layout change. It fills the width it is given (the popover caps it at 448px) and the delivery chips and the save row wrap when narrow.
