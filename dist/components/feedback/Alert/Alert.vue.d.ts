export type AlertTone = 'info' | 'success' | 'warning' | 'danger';
type __VLS_Props = {
    /** Colour and icon; `danger` is announced assertively (`role="alert"`), the others politely (`role="status"`). */
    tone?: AlertTone;
    /** Bold first line above the message; use when the message alone does not say what happened. */
    title?: string;
};
type __VLS_Slots = {
    /** Message text under the optional title; may include a link or short markup. */
    default?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    tone: AlertTone;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
