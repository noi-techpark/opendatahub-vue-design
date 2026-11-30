import { SummaryRow } from '../model/entries';
type __VLS_Props = {
    caption: string;
    rows: SummaryRow[];
    headers: {
        series: string;
        count: string;
        range: string;
        latest: string;
    };
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
