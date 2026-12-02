import { LegendEntry } from '../model/entries';
type __VLS_Props = {
    entries: LegendEntry[];
    readings: Record<string, string>;
    time?: string;
    side: 'left' | 'right';
    withDetail: string;
    withValue: string;
    more?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
