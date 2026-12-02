import { ChartGaps, ChartRange, NumberPoint } from '../SeriesChart/model/types';
export declare const SPARKLINE_BUCKETS = 60;
export declare const sparklinePath: (points: readonly NumberPoint[], range: ChartRange, periodSeconds: number, gaps: ChartGaps) => string;
