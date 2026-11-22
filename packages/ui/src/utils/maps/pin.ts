// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Hue of a kind of place: the string hash of the databrowser's map, which colours each dataset's
 * pins the same way on every visit. The hash can go negative and CSS wraps the hue.
 */
export function kindColor(kind: string, saturation = 100, lightness = 75): string {
  let hash = 0
  for (let index = 0; index < kind.length; index++) {
    hash = kind.charCodeAt(index) + ((hash << 5) - hash)
    hash = hash & hash
  }
  return `hsl(${hash % 360}, ${saturation}%, ${lightness}%)`
}
