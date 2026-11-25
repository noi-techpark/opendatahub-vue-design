---
description: 'Dropdown for choosing one option from a list, with an optional visible prefix.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- With a mouse or keyboard the control is a button with `role="combobox"` that opens a `role="listbox"` of `role="option"` rows: arrow keys, Home and End move (disabled options are skipped), typing jumps to the option that starts with the letters, Enter or Space picks, Escape closes and returns focus to the control. The chosen option is `aria-selected`.
- On a touch screen (`pointer: coarse`) it is a native `<select>`, so phones and tablets show their own picker; the choice is made when the page loads and follows the device if the primary input changes.
- `label` is always required and rendered as a visually hidden `<label for>`; for a visible label use a surrounding `FormField`, which hands its `id` down. The visible `prefix` ("Sort:") is `aria-hidden`, so `label` is the only name read.
- `invalid`, or the `aria-invalid` a `FormField` hands down, sets `aria-invalid` and turns the border red; the message itself belongs in `FormField`'s `error`. A disabled select is shaded like a disabled text input, and `disabled` options are shown but not selectable.
- The focus ring is drawn on the wrapper (`has-[:focus-visible]`), the chevron and the check mark are `aria-hidden`, and the control is at least 44px tall on coarse pointers.

## Option list

The list is a bordered panel with the menus' radius and shadow, 36px rows, the chosen option in bold with an accent check mark and a shaded row under the pointer or the keyboard. It opens below the control, as wide as the control at least, flips above it when there is no room and scrolls past 320px, with scroll arrows at its ends. It is attached to the modal `<dialog>` that holds the control, else to the page body (`to` overrides), because a list outside a modal dialog would paint behind it. An option may use the empty string as its `value` (a "choose a field" row); the component carries it through the list transparently.

## Forms

With `name` the designed list submits the chosen `value` through its own hidden field, an empty-string option as an empty string; with `required` that field blocks the submit until an option with a value is chosen, and the control carries `aria-required`. The native select of a touch screen does the same by itself.

## Testing

In the designed list the control carries the chosen `value` as `data-value` and every row its own, so a browser test can pick `[role="option"][data-value="de"]` after clicking the `combobox`; on a touch screen the native `<select>` takes `selectOption` as usual.

## Responsive

No layout change. It fits its content by default, or fills its container's width with `block`; long option text is truncated in the control, while the list is as wide as its longest option.
