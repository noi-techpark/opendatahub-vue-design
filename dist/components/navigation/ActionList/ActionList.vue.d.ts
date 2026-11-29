import { Component } from 'vue';
export interface ActionListItem {
    /** Row headline; also the row's key, so keep titles unique. */
    title: string;
    /** Muted line under the title. */
    description?: string;
    /** Turns the row into a link instead of a button; `select` still fires on click. */
    href?: string;
    /** Icon component drawn before the text, decorative. */
    icon?: Component;
}
type __VLS_Props = {
    /** Rows in display order; each ends with an arrow to signal that it leads somewhere. */
    items: ActionListItem[];
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    select: (item: ActionListItem) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{
    onSelect?: ((item: ActionListItem) => any) | undefined;
}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
