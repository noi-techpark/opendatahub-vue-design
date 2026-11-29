export interface PlaceRow {
    key: string;
    label: string;
    /** Id of the place; a row that opens a group has none. */
    id?: string;
}
type __VLS_Props = {
    id: string;
    rows: PlaceRow[];
    /** Text of the count line, already worded ("20 of 4 312 places in view"). */
    summary: string;
    searchLabel: string;
    empty: string;
    selected?: string;
    /** A line under the count, such as the places that sit in clusters. */
    note?: string;
    /** Shows the map's own search field. */
    searchable?: boolean;
};
type __VLS_ModelProps = {
    'query'?: string;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_template: () => {
    __VLS_Slots: {
        header?: (props: {}) => any;
    };
};
type __VLS_Slots = ReturnType<typeof __VLS_template>['__VLS_Slots'];
declare const __VLS_base: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:query": (value: string) => any;
    choose: (row: PlaceRow) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:query"?: ((value: string) => any) | undefined;
    onChoose?: ((row: PlaceRow) => any) | undefined;
}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
