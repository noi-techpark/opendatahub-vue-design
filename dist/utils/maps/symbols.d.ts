/** The symbols a layer's `marker.symbol` can name. */
export type MapSymbol = 'stop' | 'station';
/** SVG path data of each symbol, `evenodd` filled, in a 24 x 24 box. */
export declare const mapSymbolPaths: Record<MapSymbol, string>;
/** The glyph of a symbol: the string a layer's `initial` holds in place of a letter. A private-use mark leads it, so no text a page passes can equal it. */
export declare const symbolGlyph: (symbol: MapSymbol) => string;
/** The symbol a glyph stands for; undefined for a letter. */
export declare function symbolOf(glyph: string): MapSymbol | undefined;
/** A glyph as text a reader can be given: the letter itself, the symbol's name for a symbol. */
export declare const glyphName: (glyph: string) => string;
/**
 * Draws a symbol centred on (`x`, `y`) in a square of `size` pixels, in the current fill style. The
 * path is scaled and moved with the transform and restored after, so the caller's state is untouched.
 */
export declare function drawSymbol(ctx: CanvasRenderingContext2D, symbol: MapSymbol, x: number, y: number, size: number): void;
