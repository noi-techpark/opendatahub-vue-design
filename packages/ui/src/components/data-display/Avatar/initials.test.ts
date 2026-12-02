// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { initialsOf } from './initials'

describe('initialsOf', () => {
  it.each([
    ['Anna Bauer', 'AB'],
    ['Anna Maria  Bauer ', 'AB'],
    ['anna', 'a'],
    ['Émile Zola', 'ÉZ'],
    ['😀 Smile', '😀S'],
    ['   ', ''],
    ['', ''],
  ])('takes the first letters of the first and last word of %j', (name, initials) => {
    expect(initialsOf(name)).toBe(initials)
  })
})
