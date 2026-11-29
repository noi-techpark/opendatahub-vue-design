import { Codec, HistoryMode } from './codecs';
export type Fields = Record<string, Codec<any>>;
export type UrlStateOf<F extends Fields> = {
    [K in keyof F]: F[K] extends Codec<infer T> ? T : never;
};
/** What a router calls its query: a value, several, or none. */
export type QueryRecord = Record<string, string | null | undefined | readonly (string | null)[]>;
export type ParamsInput = URLSearchParams | string | QueryRecord;
/** Total length of a URL in characters that a view may write; above it nothing is written. Servers and proxies commonly refuse request lines past 8 KB. */
export declare const urlBudget = 8192;
export declare function toParams(input?: ParamsInput): URLSearchParams;
/** The query of a router location: one string, or a list when a name repeats. */
export declare function toQueryRecord(params: URLSearchParams): Record<string, string | string[]>;
/** The query string with `,` `/` `:` left readable, which RFC 3986 allows in a query. Parentheses stay encoded: a link in running text would lose a trailing `)`. */
export declare function serialize(params: URLSearchParams): string;
/**
 * `parseQuery` and `stringifyQuery` for `createRouter`, so a router writes the query the way
 * `serialize` does and a link looks the same under a router and without one.
 */
export declare const urlQuery: {
    parseQuery: (search: string) => Record<string, string | string[]>;
    stringifyQuery(query: Record<string, unknown> | undefined): string;
};
/** For a router's `scrollBehavior`: a navigation that only changed the query, which must neither scroll nor jump to the anchor. */
export declare const isQueryOnlyChange: (to: {
    path: string;
    hash: string;
}, from: {
    path: string;
    hash: string;
}) => boolean;
export interface UrlDiff<F extends Fields> {
    changed: Array<keyof F & string>;
    /** `push` when any changed field pushes, `replace` when all replace, undefined when nothing changed. */
    history: HistoryMode | undefined;
}
export interface UrlSchema<F extends Fields> {
    readonly fields: F;
    readonly prefix: string;
    /** The parameter name of a field, with the prefix. */
    nameOf(key: keyof F & string): string;
    defaults(): UrlStateOf<F>;
    /** The typed state of a URL's query; missing and invalid parameters give the field's default. */
    read(input?: ParamsInput): UrlStateOf<F>;
    /**
     * The query with `state` written into it. Fields not in `state` keep what `current` has and defaults are
     * left out. No parameter of `current` moves: the view's own are rewritten where they stand, new ones are
     * placed in schema order, and other parameters stay as they were.
     */
    write(state: Partial<UrlStateOf<F>>, current?: ParamsInput): URLSearchParams;
    diff(before: UrlStateOf<F>, after: UrlStateOf<F>): UrlDiff<F>;
    equal(a: UrlStateOf<F>, b: UrlStateOf<F>): boolean;
    /** The same fields under names that start with `prefix`, for a webcomponent that shares the host's URL. */
    withPrefix(prefix: string): UrlSchema<F>;
}
/**
 * The URL schema of a view: its parameters, each with a codec. Declare it next to the route, document
 * it there, and test it with `read` and `write` (docs/url-state.md).
 */
export declare function defineUrlSchema<F extends Fields>(fields: F, options?: {
    prefix?: string;
}): UrlSchema<F>;
