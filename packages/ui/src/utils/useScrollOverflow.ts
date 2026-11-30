// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { ComponentPublicInstance, Ref } from 'vue'

export type ScrollOverflow = 'none' | 'start' | 'end' | 'both'

type Target = HTMLElement | ComponentPublicInstance | null | undefined

const elementOf = (target: Target): HTMLElement | undefined => {
  const el = target && '$el' in target ? target.$el : target
  return el instanceof HTMLElement ? el : undefined
}

/**
 * Which sides of a horizontally scrolling element still hide content: `none` when everything fits,
 * `start` when it is scrolled away from its left edge, `end` when more lies to the right, `both` in
 * between. It is measured on mount, on scroll and whenever the element or its children change size,
 * so a strip with a hidden scrollbar can still say that it scrolls.
 */
export function useScrollOverflow(target: Ref<Target>) {
  const hidden = ref({ start: false, end: false })
  let resize: ResizeObserver | undefined
  let mutation: MutationObserver | undefined

  function measure() {
    const el = elementOf(target.value)
    if (!el) return
    // One pixel of slack: scrollLeft and the widths are rounded separately on fractional zoom.
    hidden.value = { start: el.scrollLeft > 1, end: el.scrollLeft + el.clientWidth < el.scrollWidth - 1 }
  }

  function observeChildren(el: HTMLElement) {
    resize?.disconnect()
    resize?.observe(el)
    for (const child of Array.from(el.children)) resize?.observe(child)
  }

  function observe() {
    stop()
    const el = elementOf(target.value)
    if (!el) return
    el.addEventListener('scroll', measure, { passive: true })
    if (typeof ResizeObserver !== 'undefined') {
      resize = new ResizeObserver(measure)
      observeChildren(el)
    }
    if (typeof MutationObserver !== 'undefined') {
      mutation = new MutationObserver(() => {
        observeChildren(el)
        measure()
      })
      mutation.observe(el, { childList: true })
    }
    measure()
  }

  function stop() {
    resize?.disconnect()
    mutation?.disconnect()
    elementOf(target.value)?.removeEventListener('scroll', measure)
  }

  onMounted(observe)
  watch(target, (_, previous) => {
    elementOf(previous)?.removeEventListener('scroll', measure)
    observe()
  }, { flush: 'post' })
  onBeforeUnmount(stop)

  const overflow = computed<ScrollOverflow>(() => {
    const { start, end } = hidden.value
    return start && end ? 'both' : start ? 'start' : end ? 'end' : 'none'
  })
  return { overflow, measure }
}
