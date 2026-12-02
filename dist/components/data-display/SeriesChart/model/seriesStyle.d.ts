export declare const markerShapes: readonly ["circle", "square", "triangle", "diamond", "triangle-down"];
export type MarkerShape = (typeof markerShapes)[number];
export declare const chartTokenOrder: readonly [3, 4, 1, 6, 2, 7, 8, 5];
export declare const STYLE_COUNT: number;
export declare const DASH = "6 3";
export declare const DISTINCT_STYLES: number;
export interface SeriesStyle {
    token: number;
    stroke: string;
    fill: string;
    dash?: string;
    marker: MarkerShape;
}
export declare const seriesStyle: (index: number) => SeriesStyle;
export interface BandTint {
    fill: string;
    text: string;
    stroke: string;
}
export declare const bandTint: (index: number) => BandTint;
