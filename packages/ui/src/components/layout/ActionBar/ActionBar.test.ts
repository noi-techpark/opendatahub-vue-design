// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ActionBar from './ActionBar.vue'

describe('ActionBar', () => {
  it('renders the actions and, only when given, a notice above them', () => {
    const plain = mount(ActionBar, { slots: { actions: '<button>Save</button>' } })
    expect(plain.find('button').text()).toBe('Save')
    expect(plain.text()).toBe('Save')

    const noted = mount(ActionBar, {
      slots: { default: '<p data-test="notice">Saved.</p>', actions: '<button>Save</button>' },
    })
    expect(noted.find('[data-test="notice"]').text()).toBe('Saved.')
  })

  it('sticks to the bottom of the viewport unless told not to', () => {
    expect(mount(ActionBar).classes()).toContain('sticky')
    expect(mount(ActionBar, { props: { sticky: false } }).classes()).not.toContain('sticky')
  })
})
