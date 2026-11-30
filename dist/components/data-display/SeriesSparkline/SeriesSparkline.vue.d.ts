import { ChartRange, NumberPoint } from '../SeriesChart/model/types';
import { SeriesSparklineLabels } from './labels';
type __VLS_Props = {
    /** The values of the series in time order; undefined until they are loaded, which shows a placeholder bar. */
    points?: readonly NumberPoint[];
    /** The window of time the line spans; values outside it are not drawn. */
    range: ChartRange;
    /** Seconds between two values. A gap longer than twice this, or than three times the median step, breaks the line. */
    period: number;
    /** What the line is of, read by a screen reader with its numbers. A user-facing string: pass a translation. */
    label: string;
    /** Unit written after the numbers a screen reader reads. */
    unit?: string;
    /** The values could not be loaded, or the series is not a number: shows a dash that says so. */
    failed?: boolean;
    /** Position of the series in the whole page, so the line has the colour its chart and swatch have. */
    styleIndex?: number;
    /** The strings the sparkline writes; any left out keeps its English default. */
    labels?: Partial<SeriesSparklineLabels>;
    /** BCP 47 locale of the numbers a screen reader reads; the browser's when unset. */
    locale?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    points: readonly NumberPoint[];
    failed: boolean;
    labels: Partial<SeriesSparklineLabels>;
    locale: string;
    unit: string;
    styleIndex: number;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
