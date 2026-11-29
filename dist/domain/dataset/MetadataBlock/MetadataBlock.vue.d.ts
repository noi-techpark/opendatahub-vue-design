export interface MetadataSection {
    /** Key of the section; also the name of the slot that fills its body. */
    id: string;
    /** Section name, the bold text of the accordion trigger. */
    title: string;
    /** Number of entries, drawn after the title. */
    count?: number | string;
    /** Short preview of the content, drawn while the section is collapsed. */
    preview?: string;
}
type __VLS_Props = {
    /** Accordion sections in display order; each `id` names the slot that fills its body. */
    sections: MetadataSection[];
    /** Section ids that start open. */
    defaultOpen?: string[];
};
type __VLS_Slots = {
    /** Body of the section whose `id` matches the slot name. */
    [section: string]: () => unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
