import { Ref } from 'vue';
/**
 * Where an open list is attached, and the guard that keeps a modal `<dialog>` around the control
 * open while the list is: call `onOpenChange` from the list primitive's `update:open`.
 */
export declare function useListPortal(control: () => HTMLElement | null | undefined, to: () => string | HTMLElement | undefined): {
    portalTarget: Ref<string | HTMLElement, string | HTMLElement>;
    onOpenChange: (open: boolean) => void;
};
