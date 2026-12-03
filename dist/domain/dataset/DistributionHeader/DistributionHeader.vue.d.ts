import { TabNavItem } from '../../../components/navigation/TabNav/TabNav.vue';
export interface SiblingDistribution {
    /** Distribution name, the link text of the switcher item. */
    label: string;
    /** Destination of the distribution page. */
    href: string;
    /** Short qualifier drawn after the name, such as `Time series`. */
    aside?: string;
    /** Marks the distribution being viewed: `aria-current="page"` and bold text; set it on one item. */
    current?: boolean;
}
type __VLS_Props = {
    /** Distribution name, rendered as the page's `h1`. */
    title: string;
    /** Short summary under the title. */
    description?: string;
    /** Name of the parent dataset, shown as the back link. */
    datasetTitle: string;
    /** Target of the back link to the parent dataset. */
    datasetHref: string;
    /** Other distributions of the dataset; the switcher is hidden when empty. */
    siblings?: SiblingDistribution[];
    /** Text of the switcher trigger, e.g. `3 distributions in this dataset`; the trigger has no other name, so pass it whenever `siblings` is set. */
    siblingsLabel?: string;
    /** Section navigation drawn under the header; hidden when empty. */
    tabs?: TabNavItem[];
    /** Accessible name of the tab navigation; pass a translation. */
    tabsLabel?: string;
    /** Caption under the actions, such as a note that they act on the distribution and not the dataset; none is drawn when it is not set. */
    actionsNote?: string;
};
type __VLS_Slots = {
    /** Trail above the header, e.g. a Breadcrumb; omitted when empty. */
    breadcrumb?: () => unknown;
    /** Tags on the row above the title, after the link back to the dataset: access, lifecycle, real-time. */
    badges?: () => unknown;
    /** Buttons at the end of the header, such as download or bookmark; the actions note is drawn below them. */
    actions?: () => unknown;
    /** Text under the description, after the switcher: version, providers. */
    meta?: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    tabsLabel: string;
    siblings: SiblingDistribution[];
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
