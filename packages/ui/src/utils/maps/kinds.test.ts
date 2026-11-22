// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { closeKinds, hueOf, mapKindTokens, pinColorOf, resolveColor, shapeColorOf } from './kinds'
import { kindColor } from './pin'

describe('kind colours', () => {
  const element = document.createElement('div')
  element.style.setProperty('--color-map-kind-1', '237 97 97')
  document.body.append(element)

  it('names eight tokens', () => {
    expect(mapKindTokens).toHaveLength(8)
  })

  it('turns a token name into its rgb() and takes anything else as a CSS colour', () => {
    expect(resolveColor('map-kind-1', element)).toBe('rgb(237, 97, 97)')
    expect(resolveColor('hsl(10, 50%, 50%)', element)).toBe('hsl(10, 50%, 50%)')
  })

  it('keeps the databrowser hash unless the page chose', () => {
    expect(pinColorOf('parking', undefined, element)).toBe(kindColor('parking'))
    expect(pinColorOf('parking', { sensors: { color: 'map-kind-1' } }, element)).toBe(kindColor('parking'))
    expect(pinColorOf('parking', { parking: { color: 'map-kind-1' } }, element)).toBe('rgb(237, 97, 97)')
  })

  it('uses a chosen colour as it is for shapes and a darker hash otherwise', () => {
    expect(shapeColorOf('x', { x: { color: 'map-kind-1' } }, element)).toBe('rgb(237, 97, 97)')
    expect(shapeColorOf('x', undefined, element)).toBe(kindColor('x', 70, 40))
  })

  it('reads the hue of hsl and rgb colours, none for greys', () => {
    expect(hueOf('hsl(-30, 100%, 75%)')).toBe(330)
    expect(hueOf('rgb(0, 255, 0)')).toBe(120)
    expect(hueOf('rgb(10, 10, 10)')).toBeUndefined()
    expect(hueOf('red')).toBeUndefined()
  })

  it('finds kinds within 30 degrees of hue, across the wrap at 360', () => {
    expect(closeKinds({ a: 'hsl(350, 100%, 50%)', b: 'hsl(10, 100%, 50%)', c: 'hsl(120, 100%, 50%)' })).toEqual([['a', 'b']])
    expect(closeKinds({ a: 'hsl(0, 100%, 50%)', b: 'hsl(30, 100%, 50%)' })).toEqual([])
  })
})
