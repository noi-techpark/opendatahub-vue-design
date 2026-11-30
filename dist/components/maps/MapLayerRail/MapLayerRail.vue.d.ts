import { MapLayerMarker } from '../../../utils/maps/contract';
export interface MapLayer {
    /** Leave it out, or set `layer`, for a layer the reader can turn on and off. */
    kind?: 'layer';
    /** Stable identifier; the value of `selected`. */
    id: string;
    /** Name of the layer, the checkbox's label. */
    label: string;
    /** Secondary line under the name, such as the kind of data. */
    description?: string;
    /** Name of the colour token the layer is drawn with, such as `map-kind-1`; the swatch shows it so the rail is the map's key. */
    color: string;
    /** One or two characters in the swatch, the same as the map draws in the layer's pins: a second cue where colours repeat. */
    initial?: string;
    /** The marker the map draws in this layer's pins; pass the layer's own, so the swatch shows the same symbol. A symbol replaces `initial`. */
    marker?: MapLayerMarker;
}
/** A row that lists something the map cannot draw: it has no switch and takes no part in `selected`. */
export interface MapLayerListing {
    kind: 'listed';
    /** Stable identifier, the row's key; it never appears in `selected`. */
    id: string;
    /** Name of the entry, such as a distribution's title. */
    label: string;
    /** Identifier line under the name, such as a distribution id, in monospace. */
    meta?: string;
    /** Muted explanation of why the entry is not a layer, such as "Not on the map"; pass a translation. */
    note: string;
    /** Destination of the entry's page; an internal path goes through the app's link component. The row has no link without it. */
    href?: string;
    /** Text of the link, such as "Open page"; pass a translation whenever `href` is set. Its name also takes in `label`, so links of different rows differ. */
    linkLabel?: string;
}
export type MapLayerEntry = MapLayer | MapLayerListing;
type __VLS_Props = {
    /** Entries in display order: layers with a switch, and listed rows (`kind: 'listed'`) without one, so the rail can name everything of a dataset, including what the map cannot draw. */
    layers: MapLayerEntry[];
    /** Heading of the rail, which names the group of checkboxes. */
    title: string;
    /** Line under the heading that counts the entries, such as "11 distributions · 1 on the map"; the group is described by it. Pass a translation, with the numbers placed. */
    summary?: string;
    /** Text of the button that turns every layer on; the buttons are left out when this and `clearLabel` are not set, or when no entry is a layer. */
    allLabel?: string;
    /** Text of the button that turns every layer off. */
    clearLabel?: string;
};
type __VLS_Slots = {
    /** The map the rail controls; it takes the space beside the rail, below it on a narrow screen. */
    default?: () => unknown;
};
type __VLS_ModelProps = {
    /** Ids of the layers that are on; two-way bound with `v-model`. */
    'selected': string[];
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:selected": (value: string[]) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:selected"?: ((value: string[]) => any) | undefined;
}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
