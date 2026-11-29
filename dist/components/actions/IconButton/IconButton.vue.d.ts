type __VLS_Props = {
    /** Accessible name and tooltip; required because the button shows only an icon. */
    label: string;
    /** Hit area: `sm` is 24px for dense toolbars, `md` is 36px for headers and dialogs. */
    size?: 'sm' | 'md';
    /** Set for toggles (bookmark, follow); leave undefined for plain actions. */
    pressed?: boolean;
};
type __VLS_Slots = {
    /** The icon, usually a sized SVG; mark it `aria-hidden`, the `label` already names the button. */
    default?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    click: (event: MouseEvent) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{
    onClick?: ((event: MouseEvent) => any) | undefined;
}>, {
    size: "sm" | "md";
    pressed: boolean;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
