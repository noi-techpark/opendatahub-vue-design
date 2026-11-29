export type HistoryMode = 'push' | 'replace';
export interface Codec<T> {
    /** What the view shows when the parameter is absent or invalid; a value equal to it is never written. */
    readonly default: T;
    /** `push` makes a change a history entry of its own, `replace` rewrites the current one. */
    readonly history: HistoryMode;
    /** The values of the parameter in URL order, at least one; undefined when they are invalid. */
    parse(values: readonly string[]): T | undefined;
    /** The values to write; none leaves the parameter out. */
    format(value: T): string[];
}
export interface CodecOptions<T> {
    default?: T;
    history?: HistoryMode;
}
export declare const fieldKey: <T>(codec: Codec<T>, value: T) => string;
export declare const isDefault: <T>(codec: Codec<T>, value: T) => boolean;
/** Decimal text of at most `digits` places, without trailing zeros. */
export declare const decimal: (value: number, digits: number) => string;
export declare const toNumber: (text: string) => number | undefined;
export interface TextOptions extends CodecOptions<string> {
    /** Longer text is invalid; 500 by default. */
    maxLength?: number;
    /** The whole value must match. */
    pattern?: RegExp;
}
/** Free text such as a search. Surrounding space is trimmed; an empty value is the empty string. */
export declare function text(options?: TextOptions): Codec<string>;
export interface IntOptions {
    min?: number;
    max?: number;
    history?: HistoryMode;
}
/** A whole number; one outside `min` and `max` is invalid, not clamped, so a link never shows another page than it names. */
export declare function int(options: IntOptions & {
    default: number;
}): Codec<number>;
export declare function int(options?: IntOptions & {
    default?: undefined;
}): Codec<number | undefined>;
/** One of a fixed set, such as a sort order or a tab inside a view. Anything else is invalid. */
export declare function oneOf<const V extends string>(values: readonly V[], options: CodecOptions<V> & {
    default: V;
}): Codec<V>;
export declare function oneOf<const V extends string>(values: readonly V[], options?: CodecOptions<V> & {
    default?: undefined;
}): Codec<V | undefined>;
/** A switch: `1` is on and `0` is off, anything else is invalid; written `1`, or `0` when the default is on. */
export declare function flag(options?: CodecOptions<boolean>): Codec<boolean>;
/** Yes, no or not chosen, written `true` and `false` (a search's `closed` and `geospatial`). */
export declare function triState(options?: {
    history?: HistoryMode;
}): Codec<boolean | undefined>;
export interface ListOptions<I> {
    /** `comma` is one parameter, `a,b`; `repeat` is `a=1&a=2`, which a search's facets already use. Comma by default. */
    style?: 'comma' | 'repeat';
    /** More items are cut off; 100 by default. */
    max?: number;
    default?: I[];
    history?: HistoryMode;
}
/**
 * Several values of one codec, without repeats. Invalid items are dropped and the rest kept. In the
 * comma style `optional` tells "not set" (parameter absent) from an empty list (`name=`), which is
 * how "every layer" differs from "no layer". The repeat style cannot write an empty list, so it takes
 * neither `optional` nor a default with items: a person could never empty it.
 */
export declare function list<I>(item: Codec<I | undefined>, options: ListOptions<I> & {
    optional: true;
}): Codec<I[] | undefined>;
export declare function list<I>(item: Codec<I | undefined>, options?: ListOptions<I>): Codec<I[]>;
