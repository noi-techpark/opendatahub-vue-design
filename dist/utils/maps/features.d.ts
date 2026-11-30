import { MapFeature, MapShape } from '../../components/maps/MapView/MapView.vue';
import { MapFeatureInput, MapLayerFeature } from './contract';
import { Bbox, Position } from './types';
/** A feature as the map holds it: the caller's object plus what drawing and searching need, computed once. */
export interface SceneFeature {
    source: MapFeature;
    /** What `selected`, the list and the pins share: the record's id, prefixed by the layer's (`layer:id`) when layers are passed. */
    id: string;
    /** The layer the feature is on; a page that passes `points` or `features` gets one implicit layer per kind. */
    layerId: string;
    /** The source's own record id. */
    recordId: string;
    parentId?: string;
    titleLang?: string;
    state?: MapLayerFeature['state'];
    label: string;
    /** Lowercased, accent-free label for searching. */
    haystack: string;
    isShape: boolean;
    /** Point coordinates, or the centre of a shape's bounding box. */
    position: Position;
    bbox: Bbox;
}
export declare const isShape: (feature: MapFeature) => feature is MapShape;
/** Case- and accent-insensitive form of a string, for matching what someone types against labels. */
export declare function fold(value: string): string;
export declare function sceneFeatures(list: readonly MapFeature[]): SceneFeature[];
export declare const layerKey: (layerId: string, recordId: string) => string;
/** The features of one layer: the page's inputs as the map's own internal features. */
export declare function layerSceneFeatures(layerId: string, kind: string, inputs: readonly MapFeatureInput[], initial?: string): SceneFeature[];
/** The feature as events and slots hand it back. */
export declare function recordOfScene(feature: SceneFeature, layerKind?: string): MapLayerFeature;
/** How a kind looks, resolved once per update: the page's choice for it or the hash, and its default letter. */
export interface KindLook {
    pin: (kind: string) => string;
    shape: (kind: string) => string;
    initial: (kind: string) => string | undefined;
}
export interface Collections {
    points: GeoJSON.FeatureCollection;
    shapes: GeoJSON.FeatureCollection;
}
export declare function collectionsOf(features: readonly SceneFeature[], look: KindLook, options?: {
    withLayer?: boolean;
    style?: (feature: SceneFeature) => Partial<{
        color: string;
        state: string;
        label: string;
        bearing: number;
    }> | undefined;
}): Collections;
export declare function unionBbox(features: readonly SceneFeature[]): Bbox | undefined;
export declare function inBbox([lng, lat]: Position, [west, south, east, north]: Bbox): boolean;
export declare function distance2([lng, lat]: Position, [lng2, lat2]: Position): number;
/** Features whose label contains the query, those that start with it first, then alphabetically; at most `limit`, with the number found. */
export declare function matchFeatures(features: readonly SceneFeature[], query: string, limit: number): {
    items: SceneFeature[];
    total: number;
};
