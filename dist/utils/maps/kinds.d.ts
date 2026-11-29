import { MapKinds } from '../../components/maps/MapView/MapView.vue';
/** The colour tokens a page can name per kind (`kinds: { parking: { color: 'map-kind-1' } }`), best used in this order. */
export declare const mapKindTokens: readonly ["map-kind-1", "map-kind-2", "map-kind-3", "map-kind-4", "map-kind-5", "map-kind-6", "map-kind-7", "map-kind-8"];
/** A colour token's name becomes its `rgb()`, read where `from` sits; any other string is taken as a CSS colour. */
export declare function resolveColor(color: string, from?: Element): string;
/** The disc colour of a kind: the page's choice, else the databrowser's hash. */
export declare function pinColorOf(kind: string, kinds: MapKinds | undefined, from?: Element): string;
/** The colour of a kind's lines and areas: the page's choice as it is, else the hash at a darker tone that holds up on a thin line. */
export declare function shapeColorOf(kind: string, kinds: MapKinds | undefined, from?: Element): string;
/** Hue in degrees of an `hsl()` or `rgb()` colour, or undefined for anything else (and for greys, which have none). */
export declare function hueOf(css: string): number | undefined;
/** Pairs of kinds whose colours are less than `within` degrees of hue apart, which are hard to tell apart on a map. */
export declare function closeKinds(colors: Record<string, string>, within?: number): Array<[string, string]>;
