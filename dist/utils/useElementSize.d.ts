import { Ref } from 'vue';
/**
 * The content size of an element in pixels, kept current as the element mounts, resizes and goes away. Both
 * are 0 until measured, and stay 0 where ResizeObserver does not exist.
 */
export declare const useElementSize: (element: Ref<HTMLElement | undefined>) => {
    width: Ref<number>;
    height: Ref<number>;
};
