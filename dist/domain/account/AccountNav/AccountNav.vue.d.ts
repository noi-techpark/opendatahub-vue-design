import { Component } from 'vue';
export interface AccountNavItem {
    /** Stable key of the item within the whole nav. */
    id: string;
    /** Visible item text, truncated when too long for the sidebar. */
    label: string;
    /** Plain URL, rendered as a normal anchor; ignored when `to` is set. */
    href?: string;
    /** Router location, rendered through `linkAs` instead of an anchor. */
    to?: string | Record<string, unknown>;
    /** Marks the page on screen: bold, `aria-current="page"`, and still a link when `later`. */
    current?: boolean;
    /** Not built yet: shown muted with a badge and not a link, unless it is the current page. */
    later?: boolean;
    /** Opens another tool; draws the arrow and gives the item a tool badge. */
    external?: boolean;
    /** Two-letter mark of a tool, drawn in a square. */
    badge?: string;
    /** Icon drawn before the label; ignored when `badge` is set. */
    icon?: Component;
    /** Indents the item as a child of the one above it. */
    nested?: boolean;
}
export interface AccountNavGroup {
    /** Stable key of the group. */
    id: string;
    /** Heading of the group, also its accessible name; omit for an unlabelled group. */
    label?: string;
    /** Entries of the group, top to bottom. */
    items: AccountNavItem[];
}
export interface AccountNavUser {
    /** Full name shown in the identity block; truncated when too long. */
    name: string;
    /** Letters shown in the avatar, usually one or two. */
    initials: string;
    /** Under the name, e.g. "Basic access · Individual". */
    summary?: string;
}
type __VLS_Props = {
    /** Sections of the sidebar in order; a group's `label` is drawn as its heading and names the section. */
    groups: AccountNavGroup[];
    /** Identity block at the bottom, under the footer; hidden when omitted. */
    user?: AccountNavUser;
    /** Accessible name of the navigation landmark; pass a translation. */
    label?: string;
    /** Badge on items that are not built yet (`later`); pass a translation. */
    laterLabel?: string;
    /** Component for items that carry `to`; defaults to the one given to `provideLinkComponent`. */
    linkAs?: string | Component;
};
type __VLS_Slots = {
    /** Pinned to the bottom of the sidebar under a divider, above the identity block; drawn only when provided. */
    footer?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    label: string;
    laterLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
