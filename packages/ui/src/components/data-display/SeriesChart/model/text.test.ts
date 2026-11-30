// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { createChartText, defaultSeriesChartLabels, fill } from './text'

describe('fill', () => {
  it('replaces named values and leaves unknown placeholders as written', () => {
    expect(fill('{name}: {value}', { name: 'a' })).toBe('a: {value}')
  })
})

describe('createChartText', () => {
  it('keeps the English default of any label left out', () => {
    const { t } = createChartText({ labels: { noSeries: 'Nessuna serie.' }, locale: 'en' })
    expect(t('noSeries')).toBe('Nessuna serie.')
    expect(t('noValues')).toBe(defaultSeriesChartLabels.noValues)
  })

  it('picks the singular and the plural of a count, whole or decimated', () => {
    const { count } = createChartText({ labels: {}, locale: 'en' })
    expect(count(1, false)).toBe('1 value')
    expect(count(1441, false)).toBe('1,441 values')
    expect(count(1, true)).toBe('1 value, drawn decimated')
    expect(count(2, true)).toBe('2 values, drawn decimated')
  })

  it('writes a moment in the locale, or as the page asks', () => {
    const at = new Date(2026, 10, 27, 15, 23).getTime()
    expect(createChartText({ labels: {}, locale: 'en-GB' }).dateTime(at)).toBe('27/11/2026, 15:23')
    expect(createChartText({ labels: {}, locale: 'de' }).dateTime(at)).toBe('27.11.2026, 15:23')
    expect(createChartText({ labels: {}, locale: 'en', formatDateTime: () => 'then' }).dateTime(at)).toBe('then')
  })
})
