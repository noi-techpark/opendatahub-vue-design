import { MapTileProperties } from './contract';
export interface TileClustering {
    /** Pixel radius within which the server merges points; defaults to the one at which pins do not overlap. */
    radius?: number;
    /** Last zoom level at which the server still clusters. */
    maxZoom?: number;
}
/** Adds the clustering the caller asked for to a tile URL template, unless the template sets it already; `radius` is the one used when `clustering` names none. */
export declare function withClustering(url: string, clustering: TileClustering | false, radius?: number): string;
/** The record's own properties: the tile's, minus its bookkeeping, with the JSON `data` merged in; a bare `data` string becomes `name`. */
export declare function recordOf(properties: Record<string, unknown>): Record<string, unknown>;
/** Whether a tile's `data` is past the size the component reads (MAP-1300): it is ignored, not shown as a name. */
export declare const isOversized: (data: unknown) => boolean;
/** A string or number as text: trimmed, undefined when empty. */
export declare const trimmedText: (value: unknown) => string | undefined;
/** Name of a record: its `labelProperty`, else `title`, `name` or `Shortname`, else its id. */
export declare function labelOf(record: Record<string, unknown>, labelProperty?: string, idProperty?: string): string;
/** A record's own id, from a property of its record; undefined when absent or empty. */
export declare const recordIdOf: (record: Record<string, unknown>, recordIdProperty: string) => string | undefined;
export interface TileMember {
    id: string;
    label: string;
}
/** The records a cluster feature lists, when the server sent them (it does for small clusters only), by record id when `recordIdProperty` is given. */
export declare function membersOf(properties: Record<string, unknown>, labelProperty?: string, idProperty?: string, names?: MapTileProperties, recordIdProperty?: string): TileMember[];
/** Number of records a tile feature stands for: its count, 1 for a single record. */
export declare function countOf(properties: Record<string, unknown>, names?: MapTileProperties): number;
/** Whether a point feature is a cluster. Lines and areas are never clusters, whatever flag or count they carry (MAP-201): the caller passes only points here. */
export declare function isClusterFeature(properties: Record<string, unknown>, names?: MapTileProperties): boolean;
/** The records per layer key that a cluster says it holds; a malformed or oversized value is ignored. */
export declare function countsOf(properties: Record<string, unknown>, names?: MapTileProperties): Record<string, number> | undefined;
/** The layer keys of a feature or cluster: the comma-joined `key`. */
export declare function keysOf(properties: Record<string, unknown>, names?: MapTileProperties): string[];
/** Longest JSON text read from a tile attribute (MAP-1300). */
export declare const MAX_JSON = 100000;
