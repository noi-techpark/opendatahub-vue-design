import { MapGeometry, MultiPolygonGeometry } from './types';
/** Why a WKT text was rejected; the component maps each code to a string the app translates. */
export type WktErrorCode = 'empty' | 'syntax' | 'unsupported' | 'range' | 'tooFewPositions' | 'openRing';
/** What `parseWkt` reads: the geometries the map draws and edits, and the multi-polygon of an area filter. */
export type WktGeometry = MapGeometry | MultiPolygonGeometry;
export type WktResult = {
    geometry: WktGeometry;
    error?: undefined;
} | {
    geometry?: undefined;
    error: WktErrorCode;
};
/** Reads a WKT Point, LineString, Polygon or MultiPolygon in two dimensions; anything else is reported, never guessed at. */
export declare function parseWkt(text: string): WktResult;
/** Serialises to WKT with up to seven decimals (about a centimetre) unless told otherwise, and no trailing zeros. */
export declare function toWkt(geometry: WktGeometry, decimals?: number): string;
