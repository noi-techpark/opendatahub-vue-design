// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Lock } from '@lucide/vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import Tag from './Tag.vue'

// Layout is not computed in the test environment; the heights and the level of tags with and without an
// icon were measured in a real browser (22 px each, same top in a row), and these checks hold the classes that do it.
describe('Tag', () => {
  it('has the same box for every boxed tone, with or without an icon', () => {
    const tones = ['success', 'warning', 'danger', 'outline', 'dark', 'muted'] as const
    for (const tone of tones) {
      const plain = mount(Tag, { props: { tone }, slots: { default: 'Realtime' } })
      const withIcon = mount(Tag, { props: { tone }, slots: { default: () => [h(Lock), 'On request'] } })
      for (const wrapper of [plain, withIcon]) {
        expect(wrapper.classes()).toEqual(expect.arrayContaining(['min-h-[22px]', 'py-0.5', 'inline-flex', 'items-center']))
      }
    }
  })

  it('levels out with its neighbours in a line, whatever its first item is', () => {
    expect(mount(Tag, { slots: { default: () => [h(Lock), 'On request'] } }).classes()).toContain('align-middle')
  })

  it('sizes an icon to the line and keeps it apart from the text', () => {
    const wrapper = mount(Tag, { slots: { default: () => [h(Lock), 'On request'] } })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['gap-1', '[&>svg]:size-3', '[&>svg]:shrink-0']))
    expect(wrapper.find('svg').exists()).toBe(true)
  })
})
