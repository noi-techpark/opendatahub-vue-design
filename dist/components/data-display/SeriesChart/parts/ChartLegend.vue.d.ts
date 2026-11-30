import { LegendEntry } from '../model/entries';
type __VLS_Props = {
    entries: LegendEntry[];
    readout: boolean;
    readings?: Record<string, string>;
    time?: string;
    hint: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    time: string;
    readings: Record<string, string>;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
