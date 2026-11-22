// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import PillLink from './PillLink.vue'

describe('PillLink', () => {
  it('PillLink is a link', () => {
    expect(mount(PillLink, { props: { href: '/datasets?q=parking' }, slots: { default: 'Parking' } }).get('a').attributes('href')).toBe('/datasets?q=parking')
  })
})
