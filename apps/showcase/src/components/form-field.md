---
description: 'Label, hint and error around any control, wired together for assistive technology.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Without `group`, a `<label for>` names the control; the slot props (`id`, `aria-describedby`, `aria-invalid`, `aria-labelledby`) must be bound onto it with `v-bind`. With `group` it renders a `<fieldset>` with the label as `<legend>`, for radio or checkbox sets, and the `action` slot is not rendered.
- `hint` and `error` are referenced from `aria-describedby`; an `error` also sets `aria-invalid` and is a `role="alert"` paragraph, so it is announced when it appears. It carries an icon and semibold danger-coloured text, so it is not colour alone.
- Optionality is stated in text (`optionalLabel`, default `optional`) rather than marking required fields; pass a translation.

## Responsive

No layout change. It fills its container's width; with the `action` slot, the label and the action sit on one row.
