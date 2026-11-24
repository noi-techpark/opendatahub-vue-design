---
description: 'Dialog that asks the person to sign in again, which stays on the page as a banner when dismissed.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- The dialog is a `Modal`: `role="dialog"` named by `title` and described by `message`, focus trapped, Esc, the overlay and the close button dismiss it.
- Dismissing does not make the sign-in go away: the same text and both actions stay in a warning banner on the page until the parent sets `open` to false, then the next expiry opens the dialog again.
- `failure` is shown in the dialog as an alert and in the banner as bold text. The sign-in button shows a spinner and is disabled while `working`.

## Responsive

The dialog is the `sm` Modal, 32px narrower than the viewport at the smallest. The banner takes the page gutters and wraps its buttons.
