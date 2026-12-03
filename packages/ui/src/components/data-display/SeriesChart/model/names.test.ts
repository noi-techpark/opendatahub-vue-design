// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { seriesNames, sharedNames } from './names'
import { createChartText } from './text'
import type { NumberSeries } from './types'

const { t } = createChartText({ labels: {}, locale: 'en' })

const station = (key: string, parts: Partial<NumberSeries> = {}): NumberSeries => ({
  key,
  kind: 'number',
  label: 'free',
  detail: 'Bolzano / Bicibox individuali',
  code: key,
  provider: 'STA',
  unit: '',
  period: 600,
  points: [],
  ...parts,
})

const legend = (series: NumberSeries[], distinct: boolean) => {
  const { texts } = seriesNames(series, t, { distinct })
  return series.map((s) => {
    const text = texts.get(s.key)!
    return [text.label, text.detail].filter(Boolean).join(' · ')
  })
}

describe('seriesNames', () => {
  const same = [station('2209'), station('2184')]

  it('tells two stations of one name apart by their code, keeping the name whole', () => {
    expect(legend(same, false)).toEqual(['free · Bolzano / Bicibox individuali · 2209', 'free · Bolzano / Bicibox individuali · 2184'])
  })

  it('keeps only the code of two stations that share everything else when the legend is distinct', () => {
    const { shared } = seriesNames(same, t, { distinct: true })
    expect(legend(same, true)).toEqual(['2209', '2184'])
    expect(shared).toEqual({ label: 'free', detail: 'Bolzano / Bicibox individuali', provider: 'STA' })
  })

  it('keeps what differs and nothing more when that already tells the entries apart', () => {
    const series = [station('2209'), station('1930', { detail: 'Bressanone / Bicibox collettivo' })]
    expect(legend(series, true)).toEqual(['Bolzano / Bicibox individuali', 'Bressanone / Bicibox collettivo'])
    expect(legend(series, false)).toEqual(['free · Bolzano / Bicibox individuali', 'free · Bressanone / Bicibox collettivo'])
  })

  it('keeps the data type of series that measure different things of one station', () => {
    const series = [station('2209'), station('2209', { key: 'occupied', label: 'occupied' })]
    expect(legend(series, true)).toEqual(['free', 'occupied'])
  })

  it('adds the provider when the code does not tell them apart', () => {
    const series = [station('103', { provider: 'A' }), station('103', { key: 'b', provider: 'B' })]
    expect(legend(series, true)).toEqual(['A', 'B'])
    expect(legend(series, false)).toEqual(['free · Bolzano / Bicibox individuali · A', 'free · Bolzano / Bicibox individuali · B'])
  })

  it('adds code and then provider only until the entries differ', () => {
    const series = [station('1', { provider: 'A' }), station('1', { key: 'b', provider: 'B' }), station('2', { key: 'c', provider: 'A' })]
    expect(legend(series, true)).toEqual(['1 · A', '1 · B', '2 · A'])
  })

  it('names the series for readings and the table with the same additions, shared parts included', () => {
    const { texts } = seriesNames(same, t, { distinct: true })
    expect(texts.get('2209')).toMatchObject({
      name: 'free · Bolzano / Bicibox individuali · 2209',
      title: 'free · Bolzano / Bicibox individuali · 2209 · STA',
    })
  })

  it('leaves a lone series whole and shares nothing', () => {
    const { shared, texts } = seriesNames([station('2209')], t, { distinct: true })
    expect(shared).toEqual({})
    expect(texts.get('2209')).toMatchObject({ label: 'free', detail: 'Bolzano / Bicibox individuali' })
  })

  it('shows series that read alike in every part whole, not empty', () => {
    const series = [station('x', { code: undefined, provider: undefined }), station('y', { code: undefined, provider: undefined })]
    expect(legend(series, true)).toEqual(['free · Bolzano / Bicibox individuali', 'free · Bolzano / Bicibox individuali'])
  })

  it('shows an entry without a code whole when only some series have one, as readings name it', () => {
    const series = [station('1'), station('2'), station('x', { code: undefined })]
    expect(legend(series, true)).toEqual(['1', '2', 'free · Bolzano / Bicibox individuali'])
    const { texts } = seriesNames(series, t, { distinct: true })
    expect(texts.get('x')!.name).toBe('free · Bolzano / Bicibox individuali')
    expect(texts.get('1')!.name).toBe('free · Bolzano / Bicibox individuali · 1')
  })

  it('keeps the code of the one series that has it, and the other whole', () => {
    const series = [station('2209', { provider: undefined }), station('x', { code: undefined, provider: undefined })]
    expect(legend(series, true)).toEqual(['2209', 'free · Bolzano / Bicibox individuali'])
    expect(legend(series, false)).toEqual(['free · Bolzano / Bicibox individuali · 2209', 'free · Bolzano / Bicibox individuali'])
  })

  it('keeps the provider of the one series that has it, and the other whole', () => {
    const series = [station('7', { provider: 'A', code: undefined }), station('y', { code: undefined, provider: undefined })]
    expect(legend(series, true)).toEqual(['A', 'free · Bolzano / Bicibox individuali'])
  })

  it('reads a forecast as another data type', () => {
    const series = [station('2209'), station('2209', { key: 'forecast', forecast: true })]
    expect(legend(series, true)).toEqual(['free', 'free (forecast)'])
  })

  it('says an empty unit nowhere', () => {
    const { texts } = seriesNames([station('a'), station('b', { unit: '%' })], t, { distinct: false })
    expect(texts.get('a')).toMatchObject({ unit: undefined, title: expect.not.stringContaining('value') })
    expect(texts.get('b')).toMatchObject({ unit: '%', title: expect.stringContaining(', in %') })
  })
})

describe('sharedNames', () => {
  it('reads the parts every series shares for a page title', () => {
    expect(sharedNames([station('2209'), station('2184')])).toEqual({
      label: 'free',
      detail: 'Bolzano / Bicibox individuali',
      provider: 'STA',
    })
  })

  it('writes a forecast as the chart does, with the labels it is given', () => {
    const series = [station('1', { forecast: true }), station('2', { forecast: true })]
    expect(sharedNames(series, { legendForecast: '{label} (previsione)' }).label).toBe('free (previsione)')
  })
})
