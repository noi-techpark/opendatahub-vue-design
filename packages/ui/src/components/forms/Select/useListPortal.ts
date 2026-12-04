// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { onBeforeUnmount, ref } from 'vue'
import type { Ref } from 'vue'

/**
 * Where an open list is attached, and the guard that keeps a modal `<dialog>` around the control
 * open while the list is: call `onOpenChange` from the list primitive's `update:open`.
 */
export function useListPortal(control: () => HTMLElement | null | undefined, to: () => string | HTMLElement | undefined) {
  const portalTarget: Ref<string | HTMLElement> = ref('body')
  let guardedDialog: HTMLDialogElement | null = null

  // The Escape that closes the list would also close the modal <dialog> around it, and an app may close
  // it on cancel too; the guard listens in the capture phase so it runs first, and stays until the
  // next task because the dialog's cancel comes after the list has closed.
  function keepDialogOpen(event: Event) {
    event.preventDefault()
    event.stopImmediatePropagation()
  }

  function releaseDialog() {
    guardedDialog?.removeEventListener('cancel', keepDialogOpen, { capture: true })
    guardedDialog = null
  }

  function onOpenChange(open: boolean) {
    if (open) {
      // A list outside the modal dialog would paint behind it, so the dialog is the default target.
      const dialog = control()?.closest('dialog') ?? null
      portalTarget.value = to() ?? dialog ?? 'body'
      releaseDialog()
      if (dialog) {
        guardedDialog = dialog
        dialog.addEventListener('cancel', keepDialogOpen, { capture: true })
      }
    } else if (guardedDialog) {
      setTimeout(releaseDialog, 0)
    }
  }

  onBeforeUnmount(releaseDialog)

  return { portalTarget, onOpenChange }
}
