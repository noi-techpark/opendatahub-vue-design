import { LayerSpecification } from 'maplibre-gl';
import { MapTileProperties } from './contract';
type Expression = unknown[] | string | number | boolean;
export interface LayerPalette {
    ink: string;
    neutral: string;
    dimmed: string;
    focus: string;
}
/** What a tile source looks like as a whole: its features carry no colour or kind of their own. */
export interface SourceLook {
    /** Colour of the pins' discs; empty for the neutral token. */
    color: string;
    /** Colour of lines and areas; empty for the neutral token. */
    shape: string;
    initial: string;
    kind?: string;
    /** For a multi-key tile source: the colour and letter of each key (layer id), so a feature takes its own layer's look. */
    keys?: Array<{
        key: string;
        color: string;
        shape: string;
        initial: string;
    }>;
}
/** The marker the pins are drawn as; only the `pin` and `compact` shapes are the image of the pin, scaled. */
export interface MarkerLook {
    shape: 'pin' | 'compact' | 'dot';
    size: number;
}
/** A merged client source: its clusters carry one count per layer, `n0`, `n1`, … in the order of `layers`. */
export interface BandSource {
    setKey: string;
    layers: number;
}
export interface LayerContext {
    source: string;
    sourceLayer?: string;
    /** Property that holds a feature's id. */
    idProperty: string;
    /** Set for tile sources, whose features share one look; unset for client data, where each feature carries `color`, `initial`, `kind` and `dimmed`. */
    look?: SourceLook;
    /** Kind of the selected place; features of other kinds are drawn grey. */
    activeKind?: string;
    palette: LayerPalette;
    /** Names of the tile attributes; geo-api's by default. */
    tileProps?: MapTileProperties;
    marker?: MarkerLook;
    /** Set on the merged client source. */
    bands?: BandSource;
    /** Set on a tile source whose clusters may carry `counts`, with the key of the set its layers are drawn from. */
    tileBandsKey?: string;
    /** The look clusters of a client source take, which carry no colour of their own: the layer's, when the source holds one. */
    fallback?: {
        color: string;
        initial: string;
    };
    /** Keys (layer ids) of a multi-key tile source that are switched on; features of other keys are not drawn. */
    visibleKeys?: string[];
    /** Features carry their own `scale`, which multiplies the marker's: the satellites of an open group. */
    scaled?: boolean;
    /** Hide the marker that collides with one drawn before it, instead of letting them overlap. */
    hideOverlap?: boolean;
    /** A live layer draws callouts: the pins, always drawn, still enter the collision index, so no pill is placed over them. */
    claimsPlace?: boolean;
    /** Features drawn as selected besides those with the `selected` feature state: a record matched by an attribute. */
    selectedWhere?: Expression;
}
/** Layer ids of a source (and source layer), in drawing order. */
export declare function layerIds(context: LayerContext): {
    fill: string;
    outline: string;
    line: string;
    pins: string;
    active: string;
};
/** The weight of a point in the client points source: 1, or the size of a closed group. A name no tile attribute is likely to have, since tile sources share the expressions. */
export declare const weightProperty = "mapviewWeight";
/** Expression for a symbol layer's `icon-image`, naming the image `pinImageId` would (or the banded pin's, for a merged cluster). */
export declare function iconImage(context: LayerContext, state: 'normal' | 'active'): Expression;
/** Scale of the pin image: `compact` is the pin at 58 %, `size` multiplies. */
export declare function markerScale(marker: MarkerLook | undefined): number;
/** Whether a pin layer stays out of the collision index; set again on the pin layers when callouts come or go. */
export declare const ignoresPlacement: (context: LayerContext) => boolean;
/** The filter of a source's pin layer; applied again when the keys switched on change. */
export declare const pinFilter: (context: LayerContext) => Expression;
export declare const polygonFilter: (context: LayerContext) => Expression;
export declare const lineFilter: (context: LayerContext) => Expression;
export declare function pinLayer(context: LayerContext): LayerSpecification;
/** The pins that match an expression, drawn as selected. */
export declare const activeWhere: (where: Expression) => Expression;
/** The pins drawn as selected: the one with this id, or every one of these ids (the parts of one record). */
export declare function activeFilter(context: LayerContext, id: string | readonly string[] | undefined): Expression;
export declare function activePinLayer(context: LayerContext, id: string | readonly string[] | undefined): LayerSpecification;
export declare function shapeColor(context: LayerContext): Expression;
/** The paint that marks shapes as selected, set again when `selectedWhere` changes. */
export declare function shapeSelection(context: LayerContext): {
    fillOpacity: Expression;
    outlineWidth: Expression;
    lineWidth: Expression;
};
/**
 * Areas in their own colour at a light fill, outlined; lines with round caps that widen from zoom
 * 10 to 16. Selected and focused shapes are thicker, and the focused one takes the focus colour.
 */
export declare function shapeLayers(context: LayerContext): LayerSpecification[];
export declare const focusSource = "mapview-focus";
export declare const focusLayer = "mapview-focus-ring";
/**
 * Empty layers that fix the drawing order, so a part of the scene (the client points, one tile
 * source, one live layer) can be rebuilt without touching the others: each part inserts its layers
 * below its anchor. From the bottom: the area, shapes, callout pills, callout obstacles, pins, the
 * selected pin, live markers, the ring. MapLibre places symbols from the top layer down, so pins
 * claim their place before the obstacles, and both before any pill.
 */
export declare const anchors: {
    readonly shapes: "mapview-anchor-shapes";
    readonly callouts: "mapview-anchor-callouts";
    readonly obstacles: "mapview-anchor-obstacles";
    readonly pins: "mapview-anchor-pins";
    readonly actives: "mapview-anchor-actives";
    readonly live: "mapview-anchor-live";
    readonly focus: "mapview-anchor-focus";
};
export declare function anchorSpecs(): LayerSpecification[];
export declare const groupSource = "mapview-groups";
export declare const groupLinkSource = "mapview-group-links";
export declare const groupDiscLayer = "mapview-groups|disc";
export declare const groupLinkLayer = "mapview-group-links|line";
/** The open group: a translucent disc in the centre's colour (opacity 0.2), a dashed connector to the chosen satellite, the pins of the group. */
export declare function groupDiscSpec(): LayerSpecification;
export declare function groupLinkSpec(palette: LayerPalette): LayerSpecification;
export declare function groupPinLayer(context: LayerContext): LayerSpecification;
/** Image name of the focus outline of a pin that is `extra` units taller than today's. */
export declare const ringImageName: (extra: number, dotDiameter?: number) => string;
/** The focus outline, laid over whichever pin or cluster has keyboard focus. */
export declare function ringLayer(): LayerSpecification;
export declare const areaSource = "mapview-area";
export declare const areaLayers: string[];
/** The area a page shows (`shape`): a light fill and an outline in the focus colour. */
export declare function areaLayerSpecs(palette: LayerPalette): LayerSpecification[];
/** Image names of a live layer's marker and its bearing arrow. */
export declare const liveImage: (state: string, color: string, initial: string) => string;
export declare const arrowImage: (color: string) => string;
export interface LiveContext {
    id: string;
    source: string;
    color: string;
    initial: string;
    palette: LayerPalette;
    /** Whether the source clusters (above 300 features, MAP-502). */
    clustered: boolean;
    /** Draw callouts instead of discs, with pills from this zoom on. */
    callout?: {
        minZoom: number;
    };
}
/** The anchor a live layer is inserted below: pills and obstacles under the pins, markers above them. */
export declare const liveAnchorOf: (id: string) => string;
/**
 * A live layer: bearing arrows under ringed discs with the layer's letter, the client's label beside each, and cluster
 * pins above 300 features. Every symbol ignores placement, so markers never hide one another; live layers sit above
 * every static one (MAP-008). With `callout` each feature is a dot with its label in a pill (`calloutSpecs`).
 */
export declare function liveLayerSpecs(live: LiveContext): LayerSpecification[];
export {};
