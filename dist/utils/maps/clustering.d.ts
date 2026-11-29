import { ClusterStrategy, MapClustering, MapMarker } from './contract';
export declare const CLIENT_MAX_ZOOM = 14;
export declare const TILE_MAX_ZOOM = 16;
export interface ResolvedClustering {
    strategy: ClusterStrategy;
    radius: number;
    clientMaxZoom: number;
    tileMaxZoom: number;
    maxBands: number;
    bandHeight: number;
    marker: Required<MapMarker>;
}
/** The radius below which a marker of this shape lets neighbours overlap: the preset radius of the shape, at its size. */
export declare const markerDiagonal: (marker: Required<MapMarker>) => number;
/**
 * The radius sent to a tile server for one source. Only the layers that can merge in the source
 * count: a multi-key source clusters its `keys` together, a source of one layer is not banded. It
 * does not follow which layers are switched on, so a toggle never changes a tile URL.
 */
export declare function tileRadius(clustering: MapClustering | undefined, marker: MapMarker | undefined, keyCount: number): number;
export declare function resolveClustering(clustering: MapClustering | undefined, marker: MapMarker | undefined, layersOn: number): ResolvedClustering;
/** A development warning when the radius lets markers of this shape overlap, else undefined. */
export declare function radiusWarning(resolved: ResolvedClustering): string | undefined;
