// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import UpdateHistory from './UpdateHistory.vue'

const latest = { author: 'skidata.push', initials: 'SK', message: 'Latest import: 12 stations updated', hash: '7fd92dc', verified: true, time: '4 minutes ago' }
const entries = [
  { kind: 'schema' as const, message: 'Add field smetadata.municipality', author: 'odh.admin', initials: 'MR', time: '3 days ago' },
  { message: 'Daily import', author: 'skidata.push', initials: 'SK', time: 'yesterday' },
]

describe('UpdateHistory', () => {
  it('highlights the latest change with author, identifier and time', () => {
    const wrapper = mount(UpdateHistory, { props: { latest, entries } })
    expect(wrapper.text()).toContain('skidata.push')
    expect(wrapper.get('code').text()).toBe('7fd92dc')
    expect(wrapper.text()).toContain('4 minutes ago')
  })

  it('marks verified updates and only those', () => {
    const verified = mount(UpdateHistory, { props: { latest, entries } })
    expect(verified.text()).toContain('Verified')
    const plain = mount(UpdateHistory, { props: { latest: { ...latest, verified: false }, entries } })
    expect(plain.text()).not.toContain('Verified')
  })

  it('marks verified entries of the log, and only those', () => {
    const wrapper = mount(UpdateHistory, {
      props: { latest: { ...latest, verified: false }, entries: [{ ...entries[0]!, verified: true }, entries[1]!] },
    })
    const rows = wrapper.findAll('ol > li')
    expect(rows[0]!.text()).toContain('Verified')
    expect(rows[1]!.text()).not.toContain('Verified')
    expect(wrapper.findAll('.border-accent')).toHaveLength(1)
  })

  it('draws the badge outlined in the accent colour with the same text colour', () => {
    const badge = mount(UpdateHistory, { props: { latest, entries } }).get('.border-accent')
    expect(badge.text()).toBe('Verified')
    expect(badge.classes()).toEqual(expect.arrayContaining(['rounded-full', 'uppercase', 'text-accent']))
  })

  it('renames the badge', () => {
    const wrapper = mount(UpdateHistory, { props: { latest, entries, verifiedLabel: 'Verificato' } })
    expect(wrapper.text()).toContain('Verificato')
  })

  it('lists every change in order, typed by kind and defaulting to data', () => {
    const wrapper = mount(UpdateHistory, { props: { latest, entries } })
    const rows = wrapper.findAll('ol > li')
    expect(rows).toHaveLength(2)
    expect(rows[0]!.text()).toContain('schema')
    expect(rows[1]!.text()).toContain('data')
  })
})
