import { MapLayerEntry } from '../MapLayerList/MapLayerList.vue';
export type { MapLayer, MapLayerEntry, MapLayerListing } from '../MapLayerList/MapLayerList.vue';
type __VLS_Props = {
    /** Entries in display order; see `MapLayerList`. */
    layers: MapLayerEntry[];
    /** Heading of the rail, which names the group of checkboxes. */
    title: string;
    /** Line under the heading that counts the entries; see `MapLayerList`. */
    summary?: string;
    /** Text of the button that turns every layer on; see `MapLayerList`. */
    allLabel?: string;
    /** Text of the button that turns every layer off. */
    clearLabel?: string;
    /** Accessible name of the filter field, drawn above `filterAbove` layers; see `MapLayerList`. */
    filterLabel?: string;
    /** The number of switchable layers above which the filter field appears. */
    filterAbove?: number;
    /** Text shown when the filter matches no layer. */
    noMatchLabel?: string;
    /** From `lg` up, ties the rail's height to the map beside it: the rail takes the map's height and its list scrolls inside, so a long list never stretches the page. Without it the rail is as tall as its list. */
    tied?: boolean;
};
type __VLS_Slots = {
    /** The map the rail controls; it takes the space beside the rail, below it on a narrow screen. */
    default?: () => unknown;
};
type __VLS_ModelProps = {
    /** Ids of the layers that are on; two-way bound with `v-model`. */
    'selected': string[];
    /** The text of the filter field; bind it with `v-model:filter` to keep it in the page's URL, else the list holds it. */
    'filter'?: string;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:selected": (value: string[]) => any;
    "update:filter": (value: string) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:selected"?: ((value: string[]) => any) | undefined;
    "onUpdate:filter"?: ((value: string) => any) | undefined;
}>, {
    summary: string;
    clearLabel: string;
    allLabel: string;
    filterLabel: string;
    filterAbove: number;
    noMatchLabel: string;
    tied: boolean;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
