type __VLS_Props = {
    /** Number of notification types chosen; drawn next to the bell once the dataset is bookmarked. */
    notificationCount?: number;
    /** Text of the button that bookmarks the dataset; pass a translation. */
    bookmarkLabel?: string;
    /** Text of the toggled-on button, which removes the bookmark when clicked; pass a translation. */
    bookmarkedLabel?: string;
    /** Text of the notifications trigger; pass a translation. */
    notificationsLabel?: string;
    /** `secondary` keeps the button quiet when another action on the page leads. */
    bookmarkVariant?: 'primary' | 'secondary';
};
type __VLS_Slots = {
    /** The notification chooser; the control appears only after the dataset is bookmarked. */
    notifications?: () => unknown;
};
type __VLS_ModelProps = {
    /** Whether the dataset is bookmarked; the button toggles it. */
    'bookmarked'?: boolean;
    /** Whether the notifications popover is open. */
    'open'?: boolean;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:open": (value: boolean) => any;
    "update:bookmarked": (value: boolean) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:open"?: ((value: boolean) => any) | undefined;
    "onUpdate:bookmarked"?: ((value: boolean) => any) | undefined;
}>, {
    notificationCount: number;
    notificationsLabel: string;
    bookmarkLabel: string;
    bookmarkedLabel: string;
    bookmarkVariant: "primary" | "secondary";
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
