// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// The symbols a layer may draw in its pins in place of the letter: one path each in a 24 x 24 box,
// filled in the letter colour. A symbol is a glyph, the form in which the letter travels through
// feature properties and image names, so no drawing code asks which a layer has.

/** The symbols a layer's `marker.symbol` can name. */
export type MapSymbol = 'stop' | 'station'

/** SVG path data of each symbol, `evenodd` filled, in a 24 x 24 box. */
export const mapSymbolPaths: Record<MapSymbol, string> = {
  /** A round sign on a post, the sign with an open centre. */
  stop: 'M12 1.5a6.5 6.5 0 1 1 0 13a6.5 6.5 0 0 1 0-13zm0 3.5a3 3 0 1 0 0 6a3 3 0 0 0 0-6zM11 14h2v8h-2z',
  /** A gabled building with a door. */
  station: 'M12 2L1.5 10H4v11h16V10h2.5L12 2zm-2.5 10h5v9h-5z',
}

const symbolGlyphMark = '\uE000'

/** The glyph of a symbol: the string a layer's `initial` holds in place of a letter. A private-use mark leads it, so no text a page passes can equal it. */
export const symbolGlyph = (symbol: MapSymbol): string => `${symbolGlyphMark}${symbol}`

/** The symbol a glyph stands for; undefined for a letter. */
export function symbolOf(glyph: string): MapSymbol | undefined {
  if (!glyph.startsWith(symbolGlyphMark)) return undefined
  const name = glyph.slice(symbolGlyphMark.length)
  return name in mapSymbolPaths ? (name as MapSymbol) : undefined
}

/** A glyph as text a reader can be given: the letter itself, the symbol's name for a symbol. */
export const glyphName = (glyph: string): string => symbolOf(glyph) ?? glyph

/**
 * Draws a symbol centred on (`x`, `y`) in a square of `size` pixels, in the current fill style. The
 * path is scaled and moved with the transform and restored after, so the caller's state is untouched.
 */
export function drawSymbol(ctx: CanvasRenderingContext2D, symbol: MapSymbol, x: number, y: number, size: number): void {
  ctx.save()
  ctx.translate(x - size / 2, y - size / 2)
  ctx.scale(size / 24, size / 24)
  ctx.fill(new Path2D(mapSymbolPaths[symbol]), 'evenodd')
  ctx.restore()
}
