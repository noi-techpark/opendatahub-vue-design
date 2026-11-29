export interface ActionMenuItem {
    /** Identifier passed to `select` when the item is picked; also the list key, so it must be unique. */
    value: string;
    /** Visible item text; a user-facing string, pass a translation. */
    label: string;
    /** `danger` sets the item in bold red to flag a destructive action. */
    tone?: 'danger';
    /** Dims the item and skips it in keyboard navigation. */
    disabled?: boolean;
    /** Draws a separator above the item. */
    separated?: boolean;
    /** Renders the item as a link to this URL, so it can be opened in a new tab; `select` still fires. Ignored while `disabled`. */
    href?: string;
}
type __VLS_Props = {
    /** Entries of the dropdown, in display order; `separated` and `tone: 'danger'` group and flag destructive ones. */
    items: ActionMenuItem[];
    /** Accessible name of the trigger; name the row it belongs to ("Actions for Thesis notebook"). */
    label: string;
    /** Direction of the trigger's three-dot icon; use horizontal in inline toolbars and vertical in table rows. */
    orientation?: 'horizontal' | 'vertical';
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    select: (value: string) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{
    onSelect?: ((value: string) => any) | undefined;
}>, {
    orientation: "horizontal" | "vertical";
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
