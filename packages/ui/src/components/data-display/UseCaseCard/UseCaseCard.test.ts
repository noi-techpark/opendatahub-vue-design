// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import UseCaseCard from './UseCaseCard.vue'

describe('UseCaseCard', () => {
  it('UseCaseCard opens an external target in a new tab with rel="noopener noreferrer"', () => {
    const link = mount(UseCaseCard, { props: { eyebrow: 'Use case', title: 'T', href: 'https://opendatahub.com/x', linkLabel: 'Read', external: true } }).get('a')
    expect(link.attributes('target')).toBe('_blank')
    expect(link.attributes('rel')).toBe('noopener noreferrer')
  })
})
