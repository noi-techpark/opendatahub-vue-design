// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Wordmark from './Wordmark.vue'

describe('Wordmark', () => {
  it('stacks one block per line', () => {
    const wrapper = mount(Wordmark, { props: { lines: ['Data', 'Browser'] } })
    expect(wrapper.findAll('span.block').map((line) => line.text())).toEqual(['Data', 'Browser'])
  })

  it('is a thin rounded box, not a heavy one', () => {
    const classes = mount(Wordmark, { props: { lines: ['Console'] } }).classes()
    expect(classes).toEqual(expect.arrayContaining(['border', 'rounded-control', 'border-primary', 'uppercase']))
    expect(classes).not.toContain('border-2')
  })
})
