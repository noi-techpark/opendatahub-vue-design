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
    /** Entries in display order: layers with a switch, and listed rows (`kind: 'listed'`) without one, so the list can name everything of a dataset, including what the map cannot draw. */
    layers: MapLayerEntry[];
    /** Heading of the list, which names the group of checkboxes. */
    title: string;
    /** Line under the heading that counts the entries, such as "7 of 10 layers on"; the group is described by it. Pass a translation, with the numbers placed. */
    summary?: string;
    /** Text of the button that turns every layer on; the buttons are left out when this and `clearLabel` are not set, or when no entry is a layer. */
    allLabel?: string;
    /** Text of the button that turns every layer off. */
    clearLabel?: string;
    /** Accessible name of a field that filters the layers by name, which narrows the list only, never `selected`; the field is drawn when this is set and the list has more switchable layers than `filterAbove`. Pass a translation. */
    filterLabel?: string;
    /** The number of switchable layers above which the filter field appears; it is for a long list, so a short one stays free of it. */
    filterAbove?: number;
    /** Text shown in place of the list when the filter matches no layer; pass a translation. */
    noMatchLabel?: string;
};
type __VLS_ModelProps = {
    /** Ids of the layers that are on; two-way bound with `v-model`. */
    'selected': string[];
    /** What the person typed in the filter field; the list holds it, so a page that wants it in its URL binds `v-model:filter`. */
    'filter'?: string;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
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
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
