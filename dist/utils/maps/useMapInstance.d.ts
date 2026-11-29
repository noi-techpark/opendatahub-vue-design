import { Ref } from 'vue';
import { Map as MapLibreMap } from 'maplibre-gl';
import { AttributionOption } from './attribution';
import { Position } from './types';
/** Quiet greyscale vector style without API key or request limits. */
export declare const defaultMapStyle = "https://tiles.openfreemap.org/styles/positron";
export type MapStatus = 'loading' | 'ready' | 'error';
export type MapLibreModule = typeof import('maplibre-gl');
export interface MapInstanceOptions {
    style: string;
    /** Where the map starts; the world, fitted to its box, without one. */
    center?: Position;
    zoom?: number;
    minZoom?: number;
    maxZoom?: number;
    attribution?: AttributionOption;
    /** Strings of MapLibre's own controls (`NavigationControl.ZoomIn`, …). */
    locale?: Record<string, string>;
}
export interface MapConfig {
    /** Style every map without its own `styleUrl` uses, such as a tile server the application's runtime configuration names; `defaultMapStyle` when absent. */
    styleUrl?: string;
    /** URL of `maplibre-gl/dist/maplibre-gl-worker.mjs` as the host's bundler serves it. */
    workerUrl?: string;
}
/**
 * Settings shared by every map, applied when the first map is created. maplibre-gl 6 starts its
 * worker from a file next to its own module, which a bundler that folds the library into a chunk
 * (Vite does, in dev and in build) no longer has: such a host passes the worker's URL here once,
 * `import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'`. The library cannot do it
 * itself, because a `?url` import inside a published package breaks Vite's dependency pre-bundling.
 */
export declare function configureMap(options: MapConfig): void;
/** The style a map without a `styleUrl` of its own uses: the one set with `configureMap`, else `defaultMapStyle`. */
export declare function configuredMapStyle(): string;
/**
 * Creates one MapLibre map in `container` once mounted and removes it on unmount, releasing the
 * WebGL context (browsers allow only a handful). The library is imported dynamically, so it is
 * a separate chunk and never evaluated on the server or by pages that show no map.
 */
export declare function useMapInstance(container: Ref<HTMLElement | undefined>, options: () => MapInstanceOptions): {
    map: import('vue').ShallowRef<MapLibreMap | undefined, MapLibreMap | undefined>;
    maplibre: import('vue').ShallowRef<typeof import('maplibre-gl') | undefined, typeof import('maplibre-gl') | undefined>;
    status: Ref<MapStatus, MapStatus>;
    failure: Ref<string | undefined, string | undefined>;
    onStyleLoad: (handler: (map: MapLibreMap, maplibre: MapLibreModule) => void) => void;
    setStyle: (style: string) => void;
};
/** Width of an element, kept current by a ResizeObserver; 0 until measured. */
export declare function useElementWidth(element: Ref<HTMLElement | undefined>): Ref<number, number>;
