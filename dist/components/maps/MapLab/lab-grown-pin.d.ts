/** Band height, in pin units, that carries 10 px bold text with room above and below. */
export declare const bandHeight = 13;
/** Layers shown as bands before the rest are summed into one grey "+N" band (the prop `maxBands`). */
export declare const defaultMaxBands = 4;
export interface GrownGeometry {
    /** Extra height over today's pin. */
    extra: number;
    height: number;
    band: number;
    /** Font size of the band text in px. */
    font: number;
}
/** Bands drawn for a cluster of `layers` layers: one each up to `maxBands`, then one more for "+N". */
export declare const bandsFor: (layers: number, maxBands?: number) => number;
/** Every band has at least the readable height; the pin grows only when today's head cannot hold them. */
export declare function grownGeometry(bands: number): GrownGeometry;
/** Clusters sit at the weighted mean of their points, so two can end up closer than the radius; measured, a 30 % margin on the diagonal leaves no overlap from four layers on and at most one small pair in 35 views below that. */
export declare const radiusMargin = 1.3;
/** Cluster radius that keeps the tallest possible pin of `layersOn` layers from overlapping another: its diagonal with the margin. One layer is today's pin and today's radius. */
export declare function grownRadius(layersOn: number, maxBands?: number): number;
export interface GrownEntry {
    letter: string;
    color: string;
    count: number;
}
export declare const abbreviate: (n: number) => string;
/** Half width of the coloured head at a height, in pin units; 0 above its top. */
export declare function headChord(y: number, extra: number): number;
/** The pin as an SVG string; every id is unique to the pin. */
export declare function grownPinSvg(entries: GrownEntry[], ink?: string, surface?: string, maxBands?: number): string;
/** A marker element: today's anchor (the image's bottom edge lies 8 px under the coordinate), so a taller pin grows upward. */
export declare function grownPinElement(entries: GrownEntry[], ink?: string, surface?: string, maxBands?: number): HTMLDivElement;
export declare const grownAnchorOffset: [number, number];
