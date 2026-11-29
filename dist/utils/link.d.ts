import { Component } from 'vue';
/**
 * Registers the component that renders internal links (the router's `RouterLink`, which must
 * accept a `to` prop). Call it once in the root component; every component of the library that
 * takes an `href` then navigates without a page load.
 */
export declare function provideLinkComponent(component: Component): void;
export declare function useLinkComponent(): Component | undefined;
export declare function isExternalHref(href: string): boolean;
/** Paths that the app's router can resolve: absolute (`/datasets`) or query-only (`?tab=x`). */
export declare function isInternalPath(href: string): boolean;
