// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { onBeforeUnmount, ref, watch } from 'vue'
import type { Ref } from 'vue'

/**
 * The content size of an element in pixels, kept current as the element mounts, resizes and goes away. Both
 * are 0 until measured, and stay 0 where ResizeObserver does not exist.
 */
export const useElementSize = (element: Ref<HTMLElement | undefined>): { width: Ref<number>; height: Ref<number> } => {
  const width = ref(0)
  const height = ref(0)
  let observer: ResizeObserver | undefined

  const stop = watch(
    element,
    (target) => {
      observer?.disconnect()
      observer = undefined
      if (target == null) return
      const box = target.getBoundingClientRect()
      width.value = box.width
      height.value = box.height
      if (typeof ResizeObserver === 'undefined') return
      observer = new ResizeObserver((entries) => {
        const content = entries[0]?.contentRect
        if (content == null) return
        width.value = content.width
        height.value = content.height
      })
      observer.observe(target)
    },
    { flush: 'post', immediate: true },
  )

  onBeforeUnmount(() => {
    stop()
    observer?.disconnect()
  })

  return { width, height }
}
