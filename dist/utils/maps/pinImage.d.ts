export declare const outline = "M54.8432 53.2249C61.0773 47.6404 65 39.5283 65 30.5C65 13.6553 51.3447 0 34.5 0C17.6553 0 4 13.6553 4 30.5C4 39.5283 7.92275 47.6404 14.1568 53.2249C14.1776 53.246 14.1984 53.2669 14.2194 53.2879L24.591 63.6595C30.0636 69.1321 38.9364 69.1321 44.409 63.6595L54.7806 53.2879C54.8016 53.2669 54.8224 53.246 54.8432 53.2249Z";
export declare const disc = "M59.4324 30.7162C59.4324 44.3666 48.3666 55.4324 34.7162 55.4324C21.0658 55.4324 10 44.3666 10 30.7162C10 17.0658 21.0658 6 34.7162 6C48.3666 6 59.4324 17.0658 59.4324 30.7162Z";
export declare const countPatch = "M23.5 55.5L11.5 43.5L9.5 39.5H60.5L59.5 43L52.5 53.5L45 56.5L31 58L23.5 55.5Z";
export declare const pinWidth = 69;
export declare const pinHeight = 76;
/** Cluster radius at which neighbouring pins do not overlap: the diagonal of the pin, since the clusters of a zoom level are at least a radius apart. */
export declare const pinClusterRadius: number;
/** Raises the pin so that its tip lands on the coordinate (the old marker was lifted 30px). */
export declare const pinOffset: [number, number];
/** Where the count sits relative to the coordinate, in ems of the 10px count text: 65% of the pin's height. */
export declare const countOffset: [number, number];
export type PinState = 'normal' | 'dim' | 'active' | 'ring';
export interface PinSpec {
    state: PinState;
    /** CSS colour of the disc; empty for the neutral token. */
    color: string;
    /** Letter or two in the disc. */
    initial: string;
    /** The count drawn into the white patch, such as `1`, `207` or `12k`; empty draws none. It is part of the image so that a pin on top covers the count of one beneath. */
    count: string;
    /** The `compact` marker: the count of a cluster is drawn in the disc, large enough to read at 58 %, and the patch stays empty. */
    compact?: boolean;
    /** A live layer's marker: the dot ringed in ink, so a moving thing reads apart from a place of the same colour drawn as a dot. */
    live?: boolean;
}
export interface PinTheme {
    surface: string;
    ink: string;
    /** The letter or count on a coloured disc or band, which the kind colours are tuned to. */
    letter: string;
    neutral: string;
    dimmed: string;
    focus: string;
    font: string;
}
export declare function pinTheme(from: Element): PinTheme;
export declare function pinImageId({ state, color, initial, count, compact }: PinSpec): string;
export declare function parsePinImageId(id: string): PinSpec | undefined;
export declare function canvasOf(ratio: number, width?: number, height?: number): HTMLCanvasElement;
/**
 * Draws `paint` on its own canvas first and then onto the result with the drop shadow (dy 4, blur 2,
 * as in the SVG), so the shadow falls under the whole marker, not under each part.
 */
export declare function shadowed(paint: (ctx: CanvasRenderingContext2D) => void, width: number, height: number, ratio: number, state: PinState): ImageData | undefined;
/** The pin as pixels at `ratio` device pixels per CSS pixel. `ring` is the focus outline alone, transparent inside, to be laid over any pin. */
export declare function drawPin(spec: PinSpec, theme: PinTheme, ratio: number): ImageData | undefined;
export declare const dotImageId: ({ state, color, initial, count, live }: PinSpec) => string;
export declare function parseDotImageId(id: string): PinSpec | undefined;
/** Diameter of a dot marker: 16 px for a place, a bubble of 28, 36 or 46 px for a cluster by its count. */
export declare function dotDiameter(count: string): number;
/** The `dot` marker: a disc with a white rim, the layer's letter inside a place and the count inside a bubble, so colour is never the only cue. */
export declare function drawDot(spec: PinSpec, theme: PinTheme, ratio: number): ImageData | undefined;
export declare const arrowImageId: (color: string) => string;
export declare const parseArrowImageId: (id: string) => {
    color: string;
} | undefined;
/** The bearing arrow of a live marker: a triangle pointing north around the disc, which the layer rotates by the bearing. */
export declare function drawArrow(color: string, theme: PinTheme, ratio: number): ImageData | undefined;
export declare const dotRingImageId: (diameter: number) => string;
export declare const parseDotRingImageId: (id: string) => {
    diameter: number;
} | undefined;
/** The focus outline of a dot or live marker: a ring round a disc of `diameter`. */
export declare function drawDotRing(diameter: number, theme: PinTheme, ratio: number): ImageData | undefined;
export type CalloutState = 'normal' | 'dim';
export declare const calloutImageId: (state: CalloutState, color: string) => string;
export declare const calloutDotImageId: (state: CalloutState, color: string) => string;
export declare function parseCalloutImageId(id: string): {
    dot: boolean;
    state: CalloutState;
    color: string;
} | undefined;
/** Diameter of the dot a callout points at, in CSS pixels. */
export declare const calloutDotDiameter = 6;
/** The callout pill in CSS pixels: a body of `bodyHeight` and a tail below it whose tip is the image's bottom centre. */
export declare const callout: {
    width: number;
    height: number;
    bodyHeight: number;
    tail: number;
    rim: number;
};
/** The pill's fill: the layer colour laid lightly over the surface, at the strongest share that keeps the ink at 4.5:1. */
export declare function calloutTint(color: string, theme: PinTheme): string;
/**
 * How MapLibre stretches the pill round its text, in image pixels: two stretchable columns either side of the tail keep
 * the tail centred and unstretched, and only the body's middle row grows.
 */
export declare function calloutStretch(ratio: number): {
    stretchX: [number, number][];
    stretchY: [number, number][];
    content: [number, number, number, number];
};
/** The callout pill in the layer colour, or in the dimmed token for a dimmed feature: a rim of the colour round its tint. */
export declare function drawCallout(state: CalloutState, color: string, theme: PinTheme, ratio: number): ImageData | undefined;
/**
 * The dot a callout points at: a plain disc, small enough that the pills of its neighbours fit round it. A dimmed dot
 * is ringed in ink, since the grey of the dimmed token alone can vanish into the basemap.
 */
export declare function drawCalloutDot(state: CalloutState, color: string, theme: PinTheme, ratio: number): ImageData | undefined;
