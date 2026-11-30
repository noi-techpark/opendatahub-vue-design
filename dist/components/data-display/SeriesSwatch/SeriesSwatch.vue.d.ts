import { SeriesStyle } from '../SeriesChart/model/seriesStyle';
type __VLS_Props = {
    /** `number` draws the series' line with its marker, `string` three tints of the state bands. */
    kind: 'number' | 'string';
    /** Colour, dash and marker of the series: `seriesStyle(index)` for the series' position in the page. */
    look: SeriesStyle;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
