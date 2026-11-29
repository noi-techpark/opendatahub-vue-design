/** Where the head begins and ends, and where the count patch starts, in pin units. */
export declare const headTop = 6;
export declare const patchTop = 39.5;
/** The widest line of the head: the straight section is inserted here. */
export declare const splitY = 30.5;
export declare const discCenterY = 30.7162;
export declare const discCenterX = 34.7162;
export declare const discRadius = 24.7162;
export declare const defaultBandHeight = 13;
export declare const defaultMaxBands = 4;
export declare const defaultRadiusMargin = 1.3;
/** Bands drawn for a cluster of `layers` layers: one each up to `maxBands`, then one more for "+N". */
export declare const bandsFor: (layers: number, maxBands?: number) => number;
export interface BandGeometry {
    /** Height added to today's pin. */
    extra: number;
    height: number;
    /** Height of one band. */
    band: number;
    /** Font size of the band text in px. */
    font: number;
}
/** Every band has at least `bandHeight`; the pin grows only as far as today's head cannot hold them. */
export declare function bandGeometry(bands: number, bandHeight?: number): BandGeometry;
export interface BandOptions {
    maxBands?: number;
    bandHeight?: number;
    radiusMargin?: number;
}
/** Height of the tallest pin that `layers` layers on can produce. */
export declare function tallestPin(layers: number, { maxBands, bandHeight }?: BandOptions): number;
/**
 * The cluster radius that keeps the tallest pin from overlapping another: its diagonal times a
 * margin, because a cluster sits at the mean of its points and two can end up closer than the
 * radius. One layer is today's pin and today's radius, 103.
 */
export declare function bandedRadius(layers: number, options?: BandOptions): number;
/** `1234`, `12k`, `1.4M`: full up to 9,999. */
export declare function abbreviate(n: number): string;
export interface BandEntry {
    letter: string;
    color: string;
    count: number;
    layerId?: string;
}
export interface BandRow {
    /** The grey "+N" band when set. */
    more?: number;
    entry?: BandEntry;
}
/** Rows from top to bottom: the "+N" band, then the smallest count up to the largest. Ties keep the layers' order. */
export declare function bandRows(entries: readonly BandEntry[], maxBands?: number): BandRow[];
/** Text of a band: the layer's letter and its count. */
export declare const bandText: (row: BandRow) => string;
/** The screen-reader name of a cluster: every layer's share, not only the bands. */
export declare const bandsLabel: (entries: readonly BandEntry[], names?: (entry: BandEntry) => string) => string;
