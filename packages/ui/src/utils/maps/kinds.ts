// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { MapKinds } from '../../components/maps/MapView/MapView.vue'
import { tokenCss, tokenExists } from './colors'
import { kindColor } from './pin'

/** The colour tokens a page can name per kind (`kinds: { parking: { color: 'map-kind-1' } }`), best used in this order. */
export const mapKindTokens = ['map-kind-1', 'map-kind-2', 'map-kind-3', 'map-kind-4', 'map-kind-5', 'map-kind-6', 'map-kind-7', 'map-kind-8'] as const

/** A colour token's name becomes its `rgb()`, read where `from` sits; any other string is taken as a CSS colour. */
export function resolveColor(color: string, from?: Element): string {
  return tokenExists(color, from) ? tokenCss(color, from) : color
}

/** The disc colour of a kind: the page's choice, else the databrowser's hash. */
export function pinColorOf(kind: string, kinds: MapKinds | undefined, from?: Element): string {
  const chosen = kinds?.[kind]?.color
  return chosen ? resolveColor(chosen, from) : kindColor(kind)
}

/** The colour of a kind's lines and areas: the page's choice as it is, else the hash at a darker tone that holds up on a thin line. */
export function shapeColorOf(kind: string, kinds: MapKinds | undefined, from?: Element): string {
  const chosen = kinds?.[kind]?.color
  return chosen ? resolveColor(chosen, from) : kindColor(kind, 70, 40)
}

/** Hue in degrees of an `hsl()` or `rgb()` colour, or undefined for anything else (and for greys, which have none). */
export function hueOf(css: string): number | undefined {
  const hsl = /^hsl\(\s*(-?[\d.]+)/.exec(css)
  if (hsl) return ((Number(hsl[1]) % 360) + 360) % 360
  const rgb = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(css)
  if (!rgb) return undefined
  const [r, g, b] = [Number(rgb[1]) / 255, Number(rgb[2]) / 255, Number(rgb[3]) / 255]
  const max = Math.max(r, g, b)
  const delta = max - Math.min(r, g, b)
  if (delta === 0) return undefined
  const hue = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4
  return (hue * 60 + 360) % 360
}

/** Pairs of kinds whose colours are less than `within` degrees of hue apart, which are hard to tell apart on a map. */
export function closeKinds(colors: Record<string, string>, within = 30): Array<[string, string]> {
  const entries = Object.entries(colors).flatMap(([kind, css]) => {
    const hue = hueOf(css)
    return hue === undefined ? [] : [[kind, hue] as const]
  })
  const pairs: Array<[string, string]> = []
  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      const gap = Math.abs(entries[i]![1] - entries[j]![1])
      if (Math.min(gap, 360 - gap) < within) pairs.push([entries[i]![0], entries[j]![0]])
    }
  }
  return pairs
}
