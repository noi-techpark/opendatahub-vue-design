import { LayerFilter } from '../maps/layerFilters';
import { Shape } from '../maps/shape';
import { Bbox, Position } from '../maps/types';
import { Codec, HistoryMode } from './codecs';
/** West, south, east and north, `w,s,e,n`. */
export declare function bbox(options?: {
    history?: HistoryMode;
}): Codec<Bbox | undefined>;
export interface ShapeOptions {
    history?: HistoryMode;
}
/**
 * An area as a WKT POLYGON or MULTIPOLYGON, held to the shape module's limits. A shape over the limits is invalid on read; on write it is rounded and simplified,
 * and one that cannot be made to fit is not written (the editor has refused it already).
 */
export declare function shape(options?: ShapeOptions): Codec<Shape | undefined>;
/**
 * The ids of the layers switched on, a comma-separated list; absent means all are on. An id holds no
 * whitespace or comma.
 */
export declare function layerIds(options?: {
    history?: HistoryMode;
}): Codec<string[] | undefined>;
export interface MapViewport {
    center: Position;
    zoom: number;
}
/**
 * Decimals of a coordinate at a zoom: a pixel of a 512 px tile map is 360 / (512 * 2^zoom) degrees of
 * longitude (less of latitude), the digits that resolve it plus one, so the written view reopens within
 * a tenth of a pixel of where it was.
 */
export declare const coordinateDigits: (zoom: number) => number;
/**
 * The map's view as `zoom/lat/lon`, the order of OpenStreetMap's `#map=`. Precision follows the zoom
 * (`coordinateDigits`), so the text is as short as a view finer than a pixel allows.
 */
export declare function mapView(options?: {
    history?: HistoryMode;
}): Codec<MapViewport | undefined>;
/** A record on a map: its layer and its id, as `layer:id`, the form of the map's `selected`. A layer id holds no colon. */
export interface Selection {
    layer: string;
    id: string;
}
export declare const selectionKey: ({ layer, id }: Selection) => string;
/** The layer ends at the first colon; the id may hold more. */
export declare function parseSelectionKey(key: string): Selection | undefined;
export declare function selection(options?: {
    history?: HistoryMode;
}): Codec<Selection | undefined>;
/**
 * The map's layer filter, `active:true;origin:A22|FAMAS`, in the form the tiles take it, so the page's
 * parameter, under whatever name the app gives it, and the tiles' read the same. Malformed or past the server's limits is invalid.
 */
export declare function layerFilter(options?: {
    history?: HistoryMode;
}): Codec<LayerFilter>;
