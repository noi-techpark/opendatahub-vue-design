type __VLS_Props = {
    /** Heading in the header and the dialog's accessible name; kept as a screen-reader-only title when `headerless`. */
    title: string;
    /** `bottom` is a sheet that rises from the lower edge, for narrow screens. */
    side?: 'left' | 'right' | 'bottom';
    /** Width of a side drawer: `md` is 360px, `lg` is 520px. */
    size?: 'md' | 'lg';
    /** Accessible name of the close button; pass a translation. */
    closeLabel?: string;
    /** For content that brings its own close control; the title stays for assistive technology. */
    headerless?: boolean;
};
type __VLS_Slots = {
    /** Scrollable body of the drawer. */
    default?: () => unknown;
    /** Pinned bar below the body for actions such as apply or save; omitted when empty. */
    footer?: () => unknown;
};
type __VLS_ModelProps = {
    /** Whether the drawer is shown; bind with `v-model:open`, updated when the user closes it via the button, overlay or Escape. */
    'open'?: boolean;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:open": (value: boolean) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:open"?: ((value: boolean) => any) | undefined;
}>, {
    size: "md" | "lg";
    side: "left" | "right" | "bottom";
    closeLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
