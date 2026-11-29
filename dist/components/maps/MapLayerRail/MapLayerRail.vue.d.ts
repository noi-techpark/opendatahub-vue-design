export interface MapLayer {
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
}
type __VLS_Props = {
    /** Layers in display order. */
    layers: MapLayer[];
    /** Heading of the rail, which names the group of checkboxes. */
    title: string;
    /** Text of the button that turns every layer on; the buttons are left out when this and `clearLabel` are not set. */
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
