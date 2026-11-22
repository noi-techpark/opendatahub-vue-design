// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import BookmarkActions from './BookmarkActions.vue'

const slots = { notifications: '<p>chooser</p>' }

describe('BookmarkActions', () => {
  it('offers only Bookmark before the dataset is bookmarked', () => {
    const wrapper = mount(BookmarkActions, { slots })
    const buttons = wrapper.findAll('button')
    expect(buttons).toHaveLength(1)
    expect(buttons[0]!.text()).toBe('Bookmark')
  })

  it('emits the new state when Bookmark is pressed', async () => {
    const wrapper = mount(BookmarkActions, { slots })
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('update:bookmarked')?.[0]).toEqual([true])
  })

  it('adds a Notifications control with the count once bookmarked', () => {
    const wrapper = mount(BookmarkActions, { props: { bookmarked: true, notificationCount: 4 }, slots })
    const buttons = wrapper.findAll('button')
    expect(buttons[0]!.text()).toBe('Bookmarked')
    expect(buttons[0]!.attributes('aria-pressed')).toBe('true')
    expect(buttons[1]!.text()).toContain('Notifications')
    expect(buttons[1]!.text()).toContain('4')
  })

  it('does not draw Notifications without a chooser', () => {
    const wrapper = mount(BookmarkActions, { props: { bookmarked: true } })
    expect(wrapper.findAll('button')).toHaveLength(1)
  })

  it('un-bookmarks from the Bookmarked button', async () => {
    const wrapper = mount(BookmarkActions, { props: { bookmarked: true }, slots })
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('update:bookmarked')?.[0]).toEqual([false])
  })
})
