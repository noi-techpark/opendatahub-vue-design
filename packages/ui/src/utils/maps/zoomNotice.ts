// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// The one notice a map shows while tile layers start at a zoom level it has not reached: which
// layers, and the zoom that reveals the first of them.

/** Titles named in full; a longer list names all but the last of these and counts the rest. */
export const NAMED_LAYERS = 3

export interface ZoomNotice {
  /** Distinct titles of the layers that draw nothing yet, in layer order. */
  titles: string[]
  /** The lowest `minzoom` among them: the zoom the button goes to. */
  minzoom: number
}

/** The tile layers whose `minzoom` lies above `zoom`; undefined when every one draws. Layers with one title are named once. */
export function zoomNotice(tiles: readonly { layerId: string; minzoom?: number }[], zoom: number, titleOf: (layerId: string) => string): ZoomNotice | undefined {
  const waiting = tiles.filter((tile) => (tile.minzoom ?? 0) > zoom)
  if (waiting.length === 0) return undefined
  return {
    titles: [...new Set(waiting.map((tile) => titleOf(tile.layerId)))],
    minzoom: Math.min(...waiting.map((tile) => tile.minzoom!)),
  }
}

/** Titles as one phrase in `locale`'s conjunction ("Routes, Stops and 2 more"): beyond `NAMED_LAYERS` the first ones stay and `more` says how many are left. */
export function layersPhrase(titles: readonly string[], locale: string | undefined, more: (count: number) => string): string {
  const named = titles.length > NAMED_LAYERS ? [...titles.slice(0, NAMED_LAYERS - 1), more(titles.length - (NAMED_LAYERS - 1))] : [...titles]
  return new Intl.ListFormat(locale, { style: 'long', type: 'conjunction' }).format(named)
}
