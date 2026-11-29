import { Ref, WritableComputedRef } from 'vue';
import { HistoryMode } from './codecs';
import { Fields, QueryRecord, UrlSchema, UrlStateOf } from './schema';
/** The part of a vue-router `Router` the composable uses, so the package does not depend on it. */
export interface UrlRouter {
    currentRoute: {
        value: {
            path: string;
            hash: string;
            query: QueryRecord;
        };
    };
    push(to: {
        query: Record<string, string | string[]>;
        hash?: string;
    }): unknown;
    replace(to: {
        query: Record<string, string | string[]>;
        hash?: string;
    }): unknown;
}
export interface UseUrlStateOptions {
    /** The app's router. Without it the composable reads and writes `window.location` and `history`. */
    router?: UrlRouter;
    /** Quiet time before a `replace` write, in milliseconds; 250 by default. */
    debounce?: number;
    /** Longest URL written, in characters; `urlBudget` by default. */
    budget?: number;
    /** Called, instead of writing, when the URL would pass the budget. */
    onOverflow?: (length: number) => void;
}
export interface SetOptions {
    /** Overrides the fields' own history, for example to push the search a person just submitted. */
    history?: HistoryMode;
}
export interface UrlState<F extends Fields> {
    readonly schema: UrlSchema<F>;
    /** The state of the URL with the changes still waiting for their write on top. */
    readonly state: Readonly<Ref<UrlStateOf<F>>>;
    /** The state of the URL itself, without the changes still waiting for their write: what a navigation or a refused write left. */
    readonly committed: Readonly<Ref<UrlStateOf<F>>>;
    /** Changes fields; a value of `undefined` resets the field to its default. */
    set(patch: Partial<UrlStateOf<F>>, options?: SetOptions): void;
    /** A writable ref of one field, for `v-model`. */
    model<K extends keyof F & string>(key: K): WritableComputedRef<UrlStateOf<F>[K]>;
    /** Puts the given fields (all by default) back to their defaults. */
    reset(keys?: Array<keyof F & string>): void;
    /** Writes what a debounce is still holding. */
    flush(): void;
    /** True after a change was refused because the URL would pass the budget, and while the URL is still over it. */
    readonly overflow: Readonly<Ref<boolean>>;
}
/** Fired on `window` after a write to the page's own URL, so other instances of the page re-read it. */
export declare const urlStateEvent = "odh-url-state";
/**
 * The URL as the state of a view (docs/adr/0002). Reactive in both directions: the URL (typed, with
 * defaults) is read through the schema, and `set` writes it, pushing a history entry for a deliberate
 * step and replacing it, debounced, for a continuous change. Other parameters and the fragment stay.
 * With no `router` it works on the page's own URL and `popstate`; that form is for a host without a
 * router, and a host with one mirrors the element's `state` events through its own `useUrlState`.
 *
 * The state shows a change as soon as it is `set`. A change waits in two places until the URL has it: the
 * writes already handed to the router, and the debounced replace. A change of the URL by anyone else
 * cancels what waits for the same parameter and nothing else.
 */
export declare function useUrlState<F extends Fields>(schema: UrlSchema<F>, options?: UseUrlStateOptions): UrlState<F>;
