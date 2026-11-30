import { ComponentPublicInstance, Ref } from 'vue';
export type ScrollOverflow = 'none' | 'start' | 'end' | 'both';
type Target = HTMLElement | ComponentPublicInstance | null | undefined;
/**
 * Which sides of a horizontally scrolling element still hide content: `none` when everything fits,
 * `start` when it is scrolled away from its left edge, `end` when more lies to the right, `both` in
 * between. It is measured on mount, on scroll and whenever the element or its children change size,
 * so a strip with a hidden scrollbar can still say that it scrolls.
 */
export declare function useScrollOverflow(target: Ref<Target>): {
    overflow: import('vue').ComputedRef<ScrollOverflow>;
    measure: () => void;
};
export {};
