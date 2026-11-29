export type StripBlock = 'met' | 'missed';
type __VLS_Props = {
    /** One block per period, in display order; `missed` blocks are drawn in the warning colour. */
    blocks: StripBlock[];
    /** Accessible summary of the strip, since colour alone carries the meaning; the count of missed blocks is appended to it. */
    label: string;
    /** Text under the first block, e.g. the start of the period. */
    startLabel?: string;
    /** Centred text under the strip, e.g. the overall result. */
    caption?: string;
    /** Text under the last block, e.g. `Today`. */
    endLabel?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    caption: string;
    startLabel: string;
    endLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
