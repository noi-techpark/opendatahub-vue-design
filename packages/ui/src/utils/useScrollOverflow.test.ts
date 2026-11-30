// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, useTemplateRef } from 'vue'
import { useScrollOverflow } from './useScrollOverflow'

async function measured(sizes: { client: number; scroll: number; left: number }) {
  const Probe = defineComponent({
    setup() {
      const strip = useTemplateRef<HTMLElement>('strip')
      const { overflow } = useScrollOverflow(strip)
      return () => h('div', { ref: 'strip', 'data-overflow': overflow.value }, [h('span')])
    },
  })
  const proto = HTMLElement.prototype
  const define = (name: string, value: number) => Object.defineProperty(proto, name, { configurable: true, get: () => value })
  define('clientWidth', sizes.client)
  define('scrollWidth', sizes.scroll)
  define('scrollLeft', sizes.left)
  const wrapper = mount(Probe)
  await nextTick()
  return wrapper
}

describe('useScrollOverflow', () => {
  afterEach(() => {
    for (const name of ['clientWidth', 'scrollWidth', 'scrollLeft']) Reflect.deleteProperty(HTMLElement.prototype, name)
  })

  it('reports none when everything fits', async () => {
    expect((await measured({ client: 400, scroll: 400, left: 0 })).get('div').attributes('data-overflow')).toBe('none')
  })

  it('reports end when more content lies to the right', async () => {
    expect((await measured({ client: 400, scroll: 700, left: 0 })).get('div').attributes('data-overflow')).toBe('end')
  })

  it('reports both in the middle and start at the far end, after a scroll event', async () => {
    const wrapper = await measured({ client: 400, scroll: 700, left: 0 })
    Object.defineProperty(HTMLElement.prototype, 'scrollLeft', { configurable: true, get: () => 120 })
    await wrapper.get('div').trigger('scroll')
    expect(wrapper.get('div').attributes('data-overflow')).toBe('both')
    Object.defineProperty(HTMLElement.prototype, 'scrollLeft', { configurable: true, get: () => 300 })
    await wrapper.get('div').trigger('scroll')
    await nextTick()
    expect(wrapper.get('div').attributes('data-overflow')).toBe('start')
  })

  it('ignores a one pixel rounding difference', async () => {
    expect((await measured({ client: 400, scroll: 401, left: 0 })).get('div').attributes('data-overflow')).toBe('none')
  })
})
