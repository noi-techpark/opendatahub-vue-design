// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { onBeforeUnmount, ref, watch } from 'vue'
import type { Ref } from 'vue'

/**
 * The width of an element in pixels, kept current as the element mounts, resizes and goes away. It is 0
 * until measured, and stays 0 where ResizeObserver does not exist.
 */
export const useElementWidth = (element: Ref<HTMLElement | undefined>): Ref<number> => {
  const width = ref(0)
  let observer: ResizeObserver | undefined

  const stop = watch(
    element,
    (target) => {
      observer?.disconnect()
      observer = undefined
      if (target == null) return
      width.value = target.getBoundingClientRect().width
      if (typeof ResizeObserver === 'undefined') return
      observer = new ResizeObserver((entries) => {
        const box = entries[0]?.contentRect
        if (box != null) width.value = box.width
      })
      observer.observe(target)
    },
    { flush: 'post', immediate: true },
  )

  onBeforeUnmount(() => {
    stop()
    observer?.disconnect()
  })

  return width
}
