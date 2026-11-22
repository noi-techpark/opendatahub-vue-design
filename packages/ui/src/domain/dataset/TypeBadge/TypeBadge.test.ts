// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import TypeBadge from './TypeBadge.vue'

describe('TypeBadge', () => {
  it('shows the type as written', () => {
    expect(mount(TypeBadge, { props: { type: 'object · point' } }).text()).toBe('object · point')
  })

  it('colours text and numeric types, and keeps the rest neutral', () => {
    expect(mount(TypeBadge, { props: { type: 'string?' } }).classes()).toContain('bg-success-soft')
    expect(mount(TypeBadge, { props: { type: 'integer' } }).classes()).toContain('bg-warning-soft')
    expect(mount(TypeBadge, { props: { type: 'timestamp' } }).classes()).toContain('bg-surface-muted')
  })
})
