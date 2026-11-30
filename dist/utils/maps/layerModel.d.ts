import { MapFeature, MapKinds, MapTileSource } from '../../components/maps/MapView/MapView.vue';
import { MapFeatureInput, MapLayerSpec, MapLiveSource } from './contract';
import { SceneFeature } from './features';
import { TileSpec } from './scene';
/** A layer that is on, as the pins and the legend need it. */
export interface LayerInfo {
    id: string;
    kind: string;
    title: string;
    /** Letter in the disc: the layer's own, the kind's, or the first letter of the title. */
    initial: string;
    source: 'features' | 'live' | 'tiles';
}
export interface LiveSet {
    layerId: string;
    kind: string;
    /** The layer's own glyph, a symbol, over the letter its kind gives. */
    initial?: string;
    features: SceneFeature[];
    /** Set only when the source asks for callouts, with the zoom from which pills are drawn. */
    callout?: {
        minZoom: number;
    };
}
export interface Compiled {
    features: SceneFeature[];
    /** The arrays `features` was made from, which are the same objects while a layer does not change: the scene uploads the static data again only when one of them is new. */
    parts: ReadonlyArray<readonly SceneFeature[]>;
    live: LiveSet[];
    tiles: TileSpec[];
    kinds: MapKinds;
    layers: LayerInfo[];
    specs: Map<string, MapLayerSpec>;
}
/** Layers in: everything the scene draws from the layers that are on (`visible` undefined means all). */
export declare function compileLayers(specs: readonly MapLayerSpec[], visible: readonly string[] | undefined, kinds: MapKinds | undefined, overrides?: ReadonlyMap<string, readonly MapFeatureInput[]>): Compiled;
/** The older inputs as layers: one implicit layer per kind, and a tile layer per source. */
export declare function compileLegacy(points: readonly MapFeature[], features: readonly MapFeature[], tiles: readonly MapTileSource[], kinds: MapKinds | undefined): Compiled;
export type { MapLiveSource };
