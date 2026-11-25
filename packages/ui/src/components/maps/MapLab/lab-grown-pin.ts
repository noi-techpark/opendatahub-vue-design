// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Option e of the map lab: the pin where several layers share a cluster. Today's 69 x 76 pin with its
// coloured head cut into one band per layer, clipped to the head, the total count in the white part
// below as today. Width never changes. Every band has the readable height; the pin grows only in height,
// by the head's straight middle, so the tip stays where it is and the pin grows upward. At most
// `maxBands` layers get a band (default 4); the rest are one grey "+N" band.
import { pinHeight, pinWidth } from '../../../utils/maps/pinImage'
import { outline } from './lab-pins'

const disc =
  'M59.4324 30.7162C59.4324 44.3666 48.3666 55.4324 34.7162 55.4324C21.0658 55.4324 10 44.3666 10 30.7162C10 17.0658 21.0658 6 34.7162 6C48.3666 6 59.4324 17.0658 59.4324 30.7162Z'
const countPatch = 'M23.5 55.5L11.5 43.5L9.5 39.5H60.5L59.5 43L52.5 53.5L45 56.5L31 58L23.5 55.5Z'

/** Where today's pin is cut to insert the straight section: the head's widest line. */
const splitY = 30.5
const discSplitY = 30.7162
const discTop = 6
const patchTop = 39.5
/** Band height, in pin units, that carries 10 px bold text with room above and below. */
export const bandHeight = 13
/** Layers shown as bands before the rest are summed into one grey "+N" band (the prop `maxBands`). */
export const defaultMaxBands = 4

export interface GrownGeometry {
  /** Extra height over today's pin. */
  extra: number
  height: number
  band: number
  /** Font size of the band text in px. */
  font: number
}

/** Bands drawn for a cluster of `layers` layers: one each up to `maxBands`, then one more for "+N". */
export const bandsFor = (layers: number, maxBands = defaultMaxBands) => (layers > maxBands ? maxBands + 1 : layers)

/** Every band has at least the readable height; the pin grows only when today's head cannot hold them. */
export function grownGeometry(bands: number): GrownGeometry {
  const cap = patchTop - discTop
  const extra = Math.max(0, bands * bandHeight - cap)
  const band = (cap + extra) / bands
  return { extra, height: pinHeight + extra, band, font: Math.min(11, Math.round(band * 0.8)) }
}

/** Clusters sit at the weighted mean of their points, so two can end up closer than the radius; measured, a 30 % margin on the diagonal leaves no overlap from four layers on and at most one small pair in 35 views below that. */
export const radiusMargin = 1.3

/** Cluster radius that keeps the tallest possible pin of `layersOn` layers from overlapping another: its diagonal with the margin. One layer is today's pin and today's radius. */
export function grownRadius(layersOn: number, maxBands = defaultMaxBands) {
  if (layersOn < 2) return Math.round(Math.hypot(pinWidth, pinHeight))
  const height = grownGeometry(bandsFor(layersOn, maxBands)).height
  return Math.round(Math.hypot(pinWidth, height) * radiusMargin)
}

export interface GrownEntry {
  letter: string
  color: string
  count: number
}

export const abbreviate = (n: number) => (n >= 10000 ? `${Math.round(n / 1000)}k` : n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n))

/** Half width of the coloured head at a height, in pin units; 0 above its top. */
export function headChord(y: number, extra: number) {
  const centre = discSplitY
  let dy = 0
  if (y < centre) dy = centre - y
  else if (y > centre + extra) dy = y - centre - extra
  return dy >= 24.7162 ? 0 : Math.sqrt(24.7162 ** 2 - dy ** 2)
}

let sequence = 0

/** The pin as an SVG string; every id is unique to the pin. */
export function grownPinSvg(entries: GrownEntry[], ink = '#111', surface = '#fff', maxBands = defaultMaxBands) {
  const sorted = [...entries].sort((a, b) => a.count - b.count)
  const shown = sorted.slice(-maxBands)
  const hidden = sorted.length - shown.length
  const rows = hidden ? [{ more: hidden }, ...shown] : shown
  const { extra, height, band, font } = grownGeometry(rows.length)
  const id = `gp${sequence++}`
  const total = entries.reduce((sum, entry) => sum + entry.count, 0)
  const bands = rows
    .map((entry, index) => {
      const y = discTop + index * band
      const fill = 'more' in entry ? '#d9d9d9' : entry.color
      const text = 'more' in entry ? `+${entry.more}` : `${entry.letter} ${abbreviate(entry.count)}`
      return `<rect x="9" y="${y}" width="52" height="${band}" fill="${fill}"/>${
        index ? `<rect x="9" y="${y - 0.4}" width="52" height="0.8" fill="${surface}"/>` : ''
      }<text x="34.7" y="${y + band / 2}" text-anchor="middle" dominant-baseline="central" font-family="sans-serif" font-weight="700" font-size="${font}" fill="${ink}">${text}</text>`
    })
    .join('')
  // Cut at the widest line and insert the straight section; the clips overlap by 0.4 so no seam shows.
  const seam = 0.4
  const body = extra
    ? `<path d="${outline}" fill="${surface}" clip-path="url(#${id}t)"/><rect x="4" y="${splitY - seam}" width="61" height="${extra + 2 * seam}" fill="${surface}"/><path d="${outline}" fill="${surface}" transform="translate(0 ${extra})" clip-path="url(#${id}b)"/>`
    : `<path d="${outline}" fill="${surface}"/>`
  const head = extra
    ? `<clipPath id="${id}h"><path d="${disc}" clip-path="url(#${id}dt)"/><rect x="10" y="${discSplitY - seam}" width="49.4324" height="${extra + 2 * seam}"/><path d="${disc}" transform="translate(0 ${extra})" clip-path="url(#${id}db)"/></clipPath>`
    : `<clipPath id="${id}h"><path d="${disc}"/></clipPath>`
  return `<svg width="${pinWidth}" height="${height}" viewBox="0 0 ${pinWidth} ${height}" aria-hidden="true">
<defs>
<clipPath id="${id}t"><rect x="0" y="0" width="69" height="${splitY + seam}"/></clipPath>
<clipPath id="${id}b"><rect x="0" y="${splitY - seam}" width="69" height="${pinHeight}"/></clipPath>
<clipPath id="${id}dt"><rect x="0" y="0" width="69" height="${discSplitY + seam}"/></clipPath>
<clipPath id="${id}db"><rect x="0" y="${discSplitY - seam}" width="69" height="${pinHeight}"/></clipPath>
${head}
</defs>
${body}
<g clip-path="url(#${id}h)">${bands}</g>
<path d="${countPatch}" fill="${surface}" transform="translate(0 ${extra})"/>
<text x="34.5" y="${pinHeight * 0.65 + extra}" text-anchor="middle" dominant-baseline="central" font-family="sans-serif" font-size="10" fill="${ink}">${abbreviate(total)}</text>
</svg>`
}

/** A marker element: today's anchor (the image's bottom edge lies 8 px under the coordinate), so a taller pin grows upward. */
export function grownPinElement(entries: GrownEntry[], ink?: string, surface?: string, maxBands = defaultMaxBands) {
  const element = document.createElement('div')
  element.style.cssText = `pointer-events:none;width:${pinWidth}px;height:${grownGeometry(bandsFor(entries.length, maxBands)).height}px;filter:drop-shadow(0 4px 2px rgba(0,0,0,.25))`
  element.innerHTML = grownPinSvg(entries, ink, surface, maxBands)
  element.title = entries.map((entry) => `${entry.letter} ${entry.count}`).join(', ')
  return element
}
export const grownAnchorOffset: [number, number] = [0, 8]
