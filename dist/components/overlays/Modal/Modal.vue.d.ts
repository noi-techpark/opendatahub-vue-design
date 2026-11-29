export type ModalSize = 'sm' | 'md' | 'lg';
export type ModalTitleSize = 'md' | 'lg';
type __VLS_Props = {
    /** Heading and the dialog's accessible name. */
    title: string;
    /** Supporting line under the title, also the dialog's accessible description; omit when the body explains itself. */
    description?: string;
    /** Maximum width of the panel; it shrinks to fit narrow screens. */
    size?: ModalSize;
    /** `lg` is the welcome-style heading; pair it with `size="lg"`. */
    titleSize?: ModalTitleSize;
    /** Accessible name of the close button; pass a translation. */
    closeLabel?: string;
};
type __VLS_Slots = {
    /** Decorative icon beside the title, hidden from assistive technology; omitted when empty. */
    icon?: () => unknown;
    /** Scrollable body of the dialog. */
    default?: () => unknown;
    /** Right-aligned row for the dialog's actions, cancel before confirm; omitted when empty. */
    footer?: () => unknown;
};
type __VLS_ModelProps = {
    /** Whether the dialog is shown; bind with `v-model:open`, updated when the user closes it via the button, overlay or Escape. */
    'open'?: boolean;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:open": (value: boolean) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:open"?: ((value: boolean) => any) | undefined;
}>, {
    size: ModalSize;
    closeLabel: string;
    titleSize: ModalTitleSize;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
