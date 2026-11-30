import { Ref } from 'vue';
/**
 * The width of an element in pixels, kept current as the element mounts, resizes and goes away. It is 0
 * until measured, and stays 0 where ResizeObserver does not exist.
 */
export declare const useElementWidth: (element: Ref<HTMLElement | undefined>) => Ref<number>;
