import { Map as MapLibreMap } from 'maplibre-gl';
import { MapFeature, MapKinds } from '../../components/maps/MapView/MapView.vue';
import { ResolvedClustering } from './clustering';
import { MapFeatureStyle, MapTileProperties } from './contract';
import { SceneFeature } from './features';
import { LayerFilter } from './layerFilters';
import { LayerInfo, LiveSet } from './layerModel';
import { markerScale } from './layers';
import { TileClustering, TileMember } from './tiles';
import { Bbox, Position } from './types';
export { CLIENT_MAX_ZOOM as CLUSTER_MAX_ZOOM } from './clustering';
/** Live layers cluster above this many features (MAP-502). */
export declare const LIVE_CLUSTER_ABOVE = 300;
export interface TileSpec {
    /** Id of the MapLibre source. */
    id: string;
    /** Id of the layer the source belongs to. */
    layerId: string;
    url: string;
    layers: string[];
    minzoom?: number;
    maxzoom?: number;
    bounds?: Bbox;
    kind?: string;
    initial?: string;
    idProperty: string;
    /** Property of the record holding its own id, by which items are known instead of by `idProperty`. */
    recordIdProperty?: string;
    labelProperty?: string;
    titleLangProperty?: string;
    clustering?: TileClustering | false;
    /** Whether the radius and last zoom are added to the URL: a layer asks for it with `serverClustering`, the older `tiles` prop always does. */
    sendClustering: boolean;
    tileProps?: Partial<MapTileProperties>;
    /** Set on the source's URL with `setTiles`, so a change keeps the source and its layers. */
    filter?: LayerFilter;
    /** The layers a multi-key tile source draws, by key. */
    keys?: Array<{
        id: string;
        kind: string;
        hidden: boolean;
        initial?: string;
    }>;
}
/** A group to draw: the keys (selection ids) of its member points, and its parent's key when it has one. */
export interface GroupSpec {
    id: string;
    keys: string[];
    parent?: string;
}
export interface SceneOptions {
    features: readonly SceneFeature[];
    /** The arrays `features` was made from; the static sources are set again only when one is new. */
    parts?: ReadonlyArray<readonly SceneFeature[]>;
    live: readonly LiveSet[];
    /** Whether the points of `features` merge into clusters. */
    clustering: boolean;
    clusterSettings: ResolvedClustering;
    /** The radius sent to a tile server for one source. */
    tileRadius: (tile: TileSpec) => number;
    tiles: readonly TileSpec[];
    /** The layers that are on, in order. */
    layers: readonly LayerInfo[];
    /** The page's colour and letter per kind. */
    kinds?: MapKinds;
    /** Kind of the selected place, which greys out the others. */
    activeKind?: string;
    activeId?: string;
    /** The record id the tile sources know the selected place by, which differs from `activeId` when ids are prefixed by their layer. */
    activeTileId?: string;
    /** Whether pins and shapes react to the pointer; off under a drawing tool, which owns the clicks. */
    interactive: boolean;
    /** The area to draw. */
    area?: GeoJSON.Geometry;
    featureStyle?: (feature: SceneFeature) => MapFeatureStyle | undefined;
    groups?: readonly GroupSpec[];
    /** Zoom from which a group opens into a centre with satellites. */
    expandZoom?: number;
    /** Whether choosing a satellite makes it the centre. */
    promoteOnSelect?: boolean;
}
export type ItemType = 'point' | 'cluster' | 'line' | 'polygon' | 'group';
/** One thing the map shows, as the keyboard, the list and the detail panel see it. */
export interface SceneItem {
    key: string;
    type: ItemType;
    sourceId: string;
    sourceLayer?: string;
    /** Whether it comes from a tile source rather than from the caller's features. */
    tiles: boolean;
    /** Whether it is drawn by a live layer. */
    live?: boolean;
    /** Id of the layer the item is on; a cluster that spans layers has none. */
    layerId?: string;
    /** Absent for clusters, which have no identity of their own. */
    id?: string;
    /** The tile feature's own id, set when its source knows items by a record id property; feature state is keyed by it. */
    tileId?: string;
    /** Whether the record id is a tile attribute, which an expression can match without looking through the tiles. */
    byAttribute?: boolean;
    label: string;
    lng: number;
    lat: number;
    count: number;
    /** How many points the cluster is made of, which is fewer than `count` when closed groups, which weigh their size, are in it. */
    leaves?: number;
    /** The zoom the cluster was drawn at: its cell, for an area action, is that of this zoom whatever the map does next. */
    zoom?: number;
    clusterId?: number;
    /** The group a `group` item is the closed marker of. */
    groupId?: string;
    /** Members a tile cluster listed; a client cluster's are fetched with `clusterLeaves`. */
    members?: TileMember[];
    /** How many places each layer holds in a cluster, when the source says. */
    layerCounts?: Record<string, number>;
    /** Height beyond today's pin of the cluster's banded pin; the focus ring follows it. */
    extra?: number;
    /** The feature behind a point or shape; for tiles one made from the tile's attributes. */
    feature?: MapFeature;
}
export interface SceneCallbacks {
    pick: (item: SceneItem, event: {
        shift: boolean;
    }) => void;
    hover: (item: SceneItem | undefined) => void;
    /** Something in a layer's data was ignored, such as a tile `data` past the size cap. */
    warn?: (layerId: string, message: string) => void;
}
/** What the focus ring is laid over: the shape of the marker. */
export interface RingShape {
    /** Height beyond today's pin of a banded pin. */
    extra?: number;
    /** Diameter of a dot or live marker; none for a pin. */
    dot?: number;
    scale?: number;
}
/** Tile ids a source keyed by record ids remembers before its index starts again. */
export declare const RECORD_INDEX_CAP = 50000;
export declare function createScene(map: MapLibreMap, options: () => SceneOptions, callbacks: SceneCallbacks, root: Element): {
    install: () => void;
    sync: () => void;
    look: () => void;
    markSelected: (id: string | undefined, item?: SceneItem) => void;
    markFocused: (item: SceneItem | undefined) => void;
    ring: (positions: Position | Position[] | undefined, shape?: RingShape) => void;
    groupLink: (key: string | undefined) => void;
    inView: () => SceneItem[];
    itemsAt: (x: number, y: number, slack?: number) => SceneItem[];
    clusterLeaves: (sourceId: string, clusterId: number, limit: number, offset: number) => Promise<Array<{
        id: string;
        position?: Position;
    }>>;
    clusterZoom: (item: SceneItem) => Promise<number>;
    destroy: () => void;
    lookup: (id: string) => SceneFeature | undefined;
    markerScale: typeof markerScale;
    imageCount: () => number;
};
export type Scene = ReturnType<typeof createScene>;
