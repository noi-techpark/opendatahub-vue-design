/** Values per attribute name: a feature passes when, for every name, its value is one of the listed. */
export type LayerFilter = Record<string, string[]>;
export interface LayerFilterValue {
    /** The attribute's text as the tile filter compares it; `true` or `false` for a `bool`. */
    value: string;
    /** Features that carry it. */
    count: number;
}
/** One attribute a layer declares, as the filters URL lists it. */
export interface LayerFilterSpec {
    name: string;
    type: 'bool' | 'enum';
    /** The most frequent first, at most 200. */
    values: LayerFilterValue[];
    /** Features whose value is not in `values`. */
    other: number;
}
/** What one `filter` may hold: the server's clauses and values, and a `length` of the percent-encoded parameter that keeps a tile URL well inside the URL budget and the edge's request line. */
export declare const layerFilterLimits: {
    readonly clauses: 16;
    readonly values: 100;
    readonly length: 4096;
};
/**
 * The filters URL of a tile URL template: `/{z}/{x}/{y}.pbf?…` becomes `/filters`, keeping only the
 * `keys` of a merged layer. Undefined for a template of another shape.
 */
export declare function filtersUrl(tileUrl: string): string | undefined;
/** The filters URL of a merged layer for only some of its keys. */
export declare const keysFiltersUrl: (url: string, keys: readonly string[]) => string;
/** For the filters URL of a merged layer (`…/layers/filters?keys=a,b`), the filters URL of each key; empty for any other. */
export declare function keyFiltersUrls(url: string): Array<{
    key: string;
    url: string;
}>;
/** The filter with empty clauses dropped, values without repeats, names and values sorted: one filter, one text, one cached tile. */
export declare function normalizeLayerFilter(filter: LayerFilter): LayerFilter;
/** The `filter` parameter's text before percent-encoding; empty for no filter. */
export declare function encodeLayerFilter(filter: LayerFilter): string;
/** Reads a `filter` text back; undefined when it is malformed, holds a control character, names a name twice or is past the limits. Empty text is no filter. */
export declare function decodeLayerFilter(text: string): LayerFilter | undefined;
/** Which of the server's limits the filter breaks, if any; a page refuses a choice that would break one. */
export declare function layerFilterProblem(filter: LayerFilter): 'clauses' | 'values' | 'length' | undefined;
/**
 * The part of a filter one layer takes: the names it declares and, of a `bool`, only `true` and `false`.
 * The server refuses a name the layer does not declare and any other value of a `bool`. A bare name is
 * taken as an `enum`.
 */
export declare function restrictLayerFilter(filter: LayerFilter, declared: Iterable<string | Pick<LayerFilterSpec, 'name' | 'type'>>): LayerFilter;
/** The tile URL template with the filter as its `filter` parameter, in place of any it had; an empty filter removes it, an undefined one leaves the template as it is. */
export declare function withLayerFilter(url: string, filter: LayerFilter | undefined): string;
/** The filters of a filters response; entries that are not of the documented shape are dropped. */
export declare function parseLayerFilters(body: unknown): LayerFilterSpec[];
/** Reads the filters of one filters URL. */
export declare function fetchLayerFilters(url: string, fetcher?: typeof fetch, signal?: AbortSignal): Promise<LayerFilterSpec[]>;
/** The attributes of several layers as one list, in name order: counts of a value add up, `bool` only when every layer says so, the most frequent value first. */
export declare function mergeLayerFilters(lists: ReadonlyArray<readonly LayerFilterSpec[]>): LayerFilterSpec[];
