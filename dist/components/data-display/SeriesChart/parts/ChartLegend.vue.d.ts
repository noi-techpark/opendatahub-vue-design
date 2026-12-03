import { LegendEntry } from '../model/entries';
type __VLS_Props = {
    entries: LegendEntry[];
    hidden?: ReadonlySet<string>;
    fill?: boolean;
    wide?: boolean;
    readout: boolean;
    readoutEntries?: LegendEntry[];
    more?: string;
    readings?: Record<string, string>;
    time?: string;
    hint: string;
    labels: {
        legend: string;
        filter: string;
        none: string;
        shown: string;
        showAll: string;
    };
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    toggle: (key: string) => any;
    highlight: (key: string | undefined) => any;
    showAll: () => any;
}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{
    onToggle?: ((key: string) => any) | undefined;
    onHighlight?: ((key: string | undefined) => any) | undefined;
    onShowAll?: (() => any) | undefined;
}>, {
    fill: boolean;
    time: string;
    hidden: ReadonlySet<string>;
    wide: boolean;
    readings: Record<string, string>;
    readoutEntries: LegendEntry[];
    more: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
