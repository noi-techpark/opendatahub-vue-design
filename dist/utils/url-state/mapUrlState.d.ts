import { Ref, WritableComputedRef } from 'vue';
import { MapErrorEvent, MapStateEvent } from '../maps/contract';
import { Position } from '../maps/types';
import { MapViewport, Selection } from './geo';
import { SetOptions } from './useUrlState';
/** The fields of the URL state a map is bound to, by the key each has in the app's schema; the names are the app's. */
export interface MapUrlFields<L extends string, V extends string, S extends string> {
    /** Ids of the layers switched on (`layerIds` codec). */
    layers: L;
    /** The map's view (`mapView` codec). */
    view: V;
    /** The selected record (`selection` codec). */
    selection: S;
}
export type MapUrlValues<L extends string, V extends string, S extends string> = {
    [K in L]: string[] | undefined;
} & {
    [K in V]: MapViewport | undefined;
} & {
    [K in S]: Selection | undefined;
};
export interface MapUrlSource<L extends string, V extends string, S extends string> {
    state: Readonly<Ref<MapUrlValues<L, V, S>>>;
    /** The URL without changes waiting for their write: the map follows it, not a write that is refused. */
    committed: Readonly<Ref<MapUrlValues<L, V, S>>>;
    set(patch: Partial<MapUrlValues<L, V, S>>, options?: SetOptions): void;
}
export interface MapUrlOptions<L extends string, V extends string, S extends string> {
    /** The keys of the layers, the view and the selection in the source's state. */
    fields: MapUrlFields<L, V, S>;
    /** Ids of every layer the map has. With it, ids the map does not know are ignored and switching all on is written as no layer list at all. */
    allLayers?: () => readonly string[];
    /** The map frames itself (`fit`) instead of starting at a view: its first reported view is not a choice and is not written. */
    fit?: boolean;
}
export interface MapFlyTarget {
    flyTo(target: {
        center: Position;
        zoom?: number;
    }): void;
}
export interface MapUrlBinding {
    /** The view of the URL when the map was set up, for `center` and `zoom`, which the map reads only at start. */
    initial: {
        center?: Position;
        zoom?: number;
    };
    /** `v-model:visible` of the map. */
    visible: WritableComputedRef<string[] | undefined>;
    /** `v-model:selected` of the map, `layer:id`. */
    selected: WritableComputedRef<string | undefined>;
    /** `@state` of the map; keeps the view in the URL. */
    onState(event: MapStateEvent): void;
    /** `@ready` of the map: on a URL with no view the view it starts at is the baseline, so a first pan is written. With `fit` the first reported view is the baseline instead. */
    onReady(map: {
        getCenter(): {
            lng: number;
            lat: number;
        };
        getZoom(): number;
    }): void;
    /** `@error` of the map: a selection the map did not find is dropped from the URL by replacing the entry, so Back is not sent to the link that pushes it again. */
    onError(event: MapErrorEvent): void;
    /** Moves the map when the view in the URL changes by another way than the map's own (back, a pasted link); when the URL loses its view, back to the baseline view. */
    follow(map: Ref<MapFlyTarget | null | undefined>): void;
}
/**
 * Binds a `MapView` to three fields of a `useUrlState` (`options.fields`): the layer list, the view and
 * the selection. The library holds no parameter names; the schema's codecs are `layerIds`, `mapView` and `selection`.
 */
export declare function mapUrlState<L extends string, V extends string, S extends string>(url: MapUrlSource<L, V, S>, options: MapUrlOptions<L, V, S>): MapUrlBinding;
