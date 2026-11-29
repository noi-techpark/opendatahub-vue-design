import { Bbox, MultiPolygonGeometry, PolygonGeometry, Position } from './types';
import { WktErrorCode } from './wkt';
/** The limits of ADR 0033: a longer text, more vertices (every ring position counts, the closing one too) or more polygons is a 400. */
export declare const shapeLimits: {
    readonly characters: 5000;
    readonly vertices: 250;
    readonly polygons: 10;
    readonly decimals: 5;
    readonly tolerance: 0.0005;
};
export type Shape = PolygonGeometry | MultiPolygonGeometry;
export type ShapeErrorCode = WktErrorCode | 'srid' | 'tooManyPolygons' | 'tooManyVertices' | 'tooLong' | 'collapsed';
export type ShapeResult = {
    shape: Shape;
    error?: undefined;
} | {
    shape?: undefined;
    error: ShapeErrorCode;
};
/** Reads the WKT of an area: a POLYGON or MULTIPOLYGON, longitude then latitude, with no `SRID=` prefix. */
export declare function parseShape(text: string): ShapeResult;
export declare const polygonsOf: (shape: Shape) => Position[][][];
/** Positions over all rings of all polygons. */
export declare const vertexCount: (shape: Shape) => number;
/** Corners of the shape: positions without each ring's closing one, which is the number a person counts. */
export declare const distinctVertices: (shape: Shape) => number;
/** West, south, east, north of the shape. */
export declare function bboxOf(shape: Shape): Bbox;
/** The rectangle of four edges as a closed ring. */
export declare function rectangle([west, south, east, north]: Bbox): PolygonGeometry;
/** Why a shape cannot be sent as it is, or undefined when it holds every limit. */
export declare function validateShape(shape: Shape): ShapeErrorCode | undefined;
export interface SimplifyResult {
    /** The shape to send, or undefined when `error` says it cannot be made to fit. */
    shape?: Shape;
    wkt?: string;
    /** Whether Douglas-Peucker removed any vertex; rounding alone is not simplifying. */
    simplified: boolean;
    /** Vertices before and after, for "simplified from 412". */
    from: number;
    to: number;
    error?: ShapeErrorCode;
}
/**
 * Brings a shape to the limits of ADR 0033: coordinates rounded to 5 decimals and, only when the
 * vertex or character limit does not hold, Douglas-Peucker from 0.0005 degrees, the tolerance doubled until they do. More than ten
 * polygons cannot be simplified away and are refused.
 */
export declare function simplifyShape(input: Shape): SimplifyResult;
