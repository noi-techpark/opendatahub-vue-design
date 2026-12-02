// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import UseCaseCard from './UseCaseCard.vue'

describe('UseCaseCard', () => {
  it('UseCaseCard links another site in the same tab', () => {
    const link = mount(UseCaseCard, { props: { eyebrow: 'Use case', title: 'T', href: 'https://opendatahub.com/x', linkLabel: 'Read' } }).get('a')
    expect(link.attributes('href')).toBe('https://opendatahub.com/x')
    expect(link.attributes('target')).toBeUndefined()
  })
})
