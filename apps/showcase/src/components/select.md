---
description: 'Dropdown for choosing one option from a list, with an optional visible prefix; searchable for long lists, with free text when allowed.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A `searchable` select is an editable combobox: a text `<input role="combobox" aria-autocomplete="list">` that controls the listbox and points at the highlighted row with `aria-activedescendant`, so focus stays in the field while the arrow keys move, and pressing a row does not take it either. The list is named by `label`. Home and End stay with the text field and move the caret. The empty state and the count of matches left out are announced through a `role="status"` region outside the list. While an input method composes, the list waits for the composed text.
- Otherwise, with a mouse or keyboard the control is a button with `role="combobox"` that opens a `role="listbox"` of `role="option"` rows: arrow keys, Home and End move (disabled options are skipped), typing jumps to the option that starts with the letters, Enter or Space picks, Escape closes and returns focus to the control. The chosen option is `aria-selected`.
- On a touch screen (`pointer: coarse`) it is a native `<select>`, so phones and tablets show their own picker; the choice is made when the page loads and follows the device if the primary input changes.
- `label` is always required and rendered as a visually hidden `<label for>`; for a visible label use a surrounding `FormField`, which hands its `id` down. The visible `prefix` ("Sort:") is `aria-hidden`, so `label` is the only name read.
- `invalid`, or the `aria-invalid` a `FormField` hands down, sets `aria-invalid` and turns the border red; the message itself belongs in `FormField`'s `error`. A disabled select is shaded like a disabled text input, and `disabled` options are shown but not selectable.
- The focus ring is drawn on the wrapper (`has-[:focus-visible]`), the chevron and the check mark are `aria-hidden`, and the control is at least 44px tall on coarse pointers.

## Searchable

`searchable` is the choice for a long list, and the replacement for a `TextInput` with a native `<datalist>`, whose popup the browser draws itself. Closed, the control looks like any select: same sizes, `block`, `invalid`, `prefix`, `icon` and disabled state. It is a text field holding the chosen label; a click, ArrowDown or typing opens the same designed list, and the typed letters narrow it to the options whose `label` or `description` contains them, ignoring case and accents ("citta" finds "Città"), with the matched part marked in either. An option whose label is the typed text comes first, one written exactly alike before one equal only once case and accents are ignored, so Enter takes it rather than the first label that merely contains the text. The first row is highlighted, and stays the first row's when the options change while the list is open; the arrow keys move, Enter picks, Escape closes and puts the chosen label back. When nothing matches, the list shows `emptyText` and Enter does nothing, so it never submits the form around the field.

A long list stays fast: the list renders the first 100 matches and ends with `moreLabel` ("{count} more, keep typing to narrow the list"); a thousand options filter on every keystroke without delay. Before anything is typed, the chosen option is always in the list, first when it lies past those 100, so the list opens on it. On a touch screen a searchable select keeps the designed list, because the native picker cannot search; its rows are 44px tall and its text 16px, so phones do not zoom into the field.

With `allowCustom` the model may hold text that is no option, for fields where the options are suggestions (a provider typed by name that is not registered). Here case and accents count: typed text is an option only when it is written exactly like the label of an enabled option, because values such as paths, script names or ids may differ from an option by case alone and must not be swapped for it. While it is not, the list starts with `customLabel` ("Use “{text}”"), highlighted, so Enter keeps the text, even when an option's label differs from it only in case or accents. Closing the list any other way than Escape or a pick (Tab, a click or tap outside) keeps it too: text written exactly like an enabled option's label takes that option, other text becomes the model, and an emptied field clears it (`undefined`). Without `allowCustom`, a label typed in full in any case picks its option with Enter. A disabled option is never taken for typed text. A model value that is no option's `value` shows as the text of the field; one that equals an option's `value` is that option and shows its label.

For a list loaded from a server, listen to `search`: it carries the text as typed, untrimmed, after every keystroke or finished composition, never the label the field shows again when the list closes. Debouncing it and replacing `options` with the results is the app's job; the list keeps filtering what it is given.

`clearable` adds a button that empties the model (`undefined`) while it holds a value, for filters; `clearLabel` names it. It works on every select, searchable or not.

## Option list

The list is a bordered panel with the menus' radius and shadow, 36px rows (an option's `description` muted after its label), the chosen option in bold with an accent check mark and a shaded row under the pointer or the keyboard. It opens below the control, as wide as the control at least, flips above it when there is no room and scrolls past 320px: the plain list with scroll arrows at its ends, the searchable one with a thin scrollbar. It is attached to the modal `<dialog>` that holds the control, else to the page body (`to` overrides), because a list outside a modal dialog would paint behind it. An option may use the empty string as its `value` (a "choose a field" row); the component carries it through the list transparently.

## Forms

With `name` the designed list submits the chosen `value` through its own hidden field, an empty-string option as an empty string; with `required` that field blocks the submit until an option with a value is chosen, and the control carries `aria-required`. The native select of a touch screen does the same by itself.

## Testing

In the designed list the control carries the chosen `value` as `data-value` and every row its own, so a browser test can pick `[role="option"][data-value="de"]` after clicking the `combobox`; a searchable select is filled like a text field and the custom row is `[role="option"][data-custom]`; on a touch screen the native `<select>` takes `selectOption` as usual.

## Responsive

No layout change. It fits its content by default, or fills its container's width with `block`; long option text is truncated in the control, while the list is as wide as its longest option.
