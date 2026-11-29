import { Bbox, MapGeometry, MapShapeGeometry, MultiPolygonGeometry, PolygonGeometry, Position } from './types';
export declare function bboxOfPositions(positions: Position[]): Bbox | undefined;
export declare function positionsOf(geometry: MapGeometry): Position[];
/** Every position of a geometry of any nesting depth, in order. */
export declare function flattenPositions(coordinates: unknown): Position[];
export declare function bboxOfShape(geometry: MapShapeGeometry): Bbox;
export declare function centerOfBbox([west, south, east, north]: Bbox): Position;
export declare function bboxOfGeometry(geometry: MapGeometry): Bbox;
export declare function bboxToPolygon([west, south, east, north]: Bbox): PolygonGeometry;
/** Ray casting over the outer ring, minus the holes; the border counts as outside, which is irrelevant for map points. */
export declare function inPolygon([lng, lat]: Position, polygon: PolygonGeometry): boolean;
export interface Located {
    lng: number;
    lat: number;
}
/** Whether a position lies in a polygon or in any polygon of a multi-polygon. */
export declare function inShape(position: Position, shape: PolygonGeometry | MultiPolygonGeometry): boolean;
/** The items that lie inside the area; the bbox is checked first so a large list costs one comparison per item outside it. */
export declare function withinArea<T extends Located>(items: T[], area: PolygonGeometry | MultiPolygonGeometry, bbox?: Bbox): T[];
export declare const round: (value: number, digits?: number) => number;
/** Convex hull of positions (monotone chain), closed, counter-clockwise; fewer than three distinct positions give undefined. */
export declare function convexHull(positions: readonly Position[]): Position[] | undefined;
/** Extent of the grid cell a server cluster of radius `radius` pixels occupies around its position at a zoom: the cluster's area when its members are not listed. */
export declare function clusterCell([lng, lat]: Position, zoom: number, radius: number): Bbox;
