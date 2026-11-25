// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Where the satellites of an open group sit, in screen space around the centre (MAP-211): the idea
// of analytics-v2's overlap groups, with its sizes as the bounds. Satellites shrink from 0.92 to
// 0.58 of the pin as the group grows. The ring is round the heads of the pins, which are 49 px
// wide, so its radius keeps two heads apart with room for the dashed connector between them (66 px
// for a few satellites, where analytics-v2's smaller markers use 39) and a second ring starts when
// the first is full.

export const HEAD = 49
export const MIN_SCALE = 0.58
export const MAX_SCALE = 0.92

export interface Satellite {
  /** Pixels right of the centre's head. */
  dx: number
  /** Pixels below the centre's head. */
  dy: number
  scale: number
}

export interface RingLayout {
  satellites: Satellite[]
  /** Distance from the centre to the farthest satellite. */
  extent: number
  /** Radius of the first ring. */
  inner: number
}

/** Positions for `count` satellites, the first at the top and clockwise from there. */
export function ringLayout(count: number): RingLayout {
  const scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, MAX_SCALE - ((count - 6) * (MAX_SCALE - MIN_SCALE)) / 12))
  const head = HEAD * scale
  const inner = Math.ceil((HEAD + head) / 2 + 18)
  const satellites: Satellite[] = []
  let radius = inner
  let extent = 0
  while (satellites.length < count) {
    const capacity = Math.max(2, Math.floor((2 * Math.PI * radius) / (head + 4)))
    const here = Math.min(capacity, count - satellites.length)
    for (let i = 0; i < here; i++) {
      // Two satellites sit on a diagonal: in a column they would hide each other's tails.
      const angle = (here === 2 ? -Math.PI / 4 : -Math.PI / 2) + (2 * Math.PI * i) / here
      satellites.push({ dx: Math.round(radius * Math.cos(angle) * 10) / 10, dy: Math.round(radius * Math.sin(angle) * 10) / 10, scale })
    }
    extent = radius
    radius += Math.ceil(head + 6)
  }
  return { satellites, extent, inner }
}
